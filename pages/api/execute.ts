import type { NextApiRequest, NextApiResponse } from 'next';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import ts from 'typescript';

type ExecuteBody = {
  language: 'javascript' | 'typescript' | 'python' | 'cpp' | 'java' | 'go';
  code: string;
  stdin?: string;
  version?: string;
};

const PISTON_BASE = process.env.PISTON_URL || 'http://localhost:2000/api/v2/piston';

type Runtime = {
  language: string;
  version: string;
  aliases?: string[];
};

type ExecResponse = {
  language: string;
  version: string;
  stdout: string;
  stderr: string;
  exitCode: number | null;
  time: number | null;
  output: string;
  compile: { stdout?: string; stderr?: string } | null;
  run: { stdout?: string; stderr?: string; code?: number; time?: number; memory?: number } | null;
};

let runtimeCache: { data: Runtime[]; ts: number } | null = null;
const RUNTIME_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

const EXT_MAP: Record<string, string> = {
  javascript: 'js',
  typescript: 'ts',
  python: 'py',
  cpp: 'cpp',
  java: 'java',
  go: 'go',
};

function cmpSemver(a: string, b: string) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const da = pa[i] ?? 0;
    const db = pb[i] ?? 0;
    if (da !== db) return da > db ? 1 : -1;
  }
  return 0;
}

function isNetworkFailure(error: unknown) {
  return error instanceof TypeError && error.message.toLowerCase().includes('fetch failed');
}

async function runCommand(
  command: string,
  args: string[],
  stdin = '',
  cwd?: string,
  timeout = 10000
) {
  const startedAt = Date.now();
  return await new Promise<{
    stdout: string;
    stderr: string;
    exitCode: number | null;
    time: number;
  }>((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      windowsHide: true,
      stdio: 'pipe',
    });

    let stdout = '';
    let stderr = '';
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        child.kill();
      }
    }, timeout);

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    child.on('error', (error: NodeJS.ErrnoException) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error.code === 'ENOENT') {
        reject(new Error(`Local runtime not installed: ${command}`));
        return;
      }
      reject(error);
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        stdout,
        stderr,
        exitCode: code,
        time: (Date.now() - startedAt) / 1000,
      });
    });

    if (stdin) {
      child.stdin.write(stdin);
    }
    child.stdin.end();
  });
}

function normalizeResult(
  language: string,
  version: string,
  compile: { stdout?: string; stderr?: string } | null,
  run: { stdout?: string; stderr?: string; code?: number; time?: number; memory?: number } | null
): ExecResponse {
  return {
    language,
    version,
    compile,
    run,
    stdout: run?.stdout ?? '',
    stderr: `${compile?.stderr ?? ''}${run?.stderr ?? ''}`,
    exitCode: run?.code ?? null,
    time: run?.time ?? null,
    output: `${compile?.stdout ?? ''}${run?.stdout ?? ''}`.trim(),
  };
}

async function executeLocally(body: ExecuteBody): Promise<ExecResponse> {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'codesync-'));
  const baseName = 'Main';

  try {
    switch (body.language) {
      case 'javascript': {
        const filePath = path.join(tempDir, 'main.js');
        await writeFile(filePath, body.code, 'utf8');
        const run = await runCommand('node', [filePath], body.stdin ?? '', tempDir, 6000);
        return normalizeResult('javascript', 'local-node', null, {
          stdout: run.stdout,
          stderr: run.stderr,
          code: run.exitCode ?? 1,
          time: run.time,
        });
      }

      case 'typescript': {
        const transpiled = ts.transpileModule(body.code, {
          compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2019,
          },
        });

        const compile = {
          stdout: '',
          stderr: transpiled.diagnostics?.length
            ? ts.formatDiagnosticsWithColorAndContext(transpiled.diagnostics, {
                getCurrentDirectory: () => tempDir,
                getCanonicalFileName: (fileName) => fileName,
                getNewLine: () => '\n',
              })
            : '',
        };

        const filePath = path.join(tempDir, 'main.js');
        await writeFile(filePath, transpiled.outputText, 'utf8');
        const run = await runCommand('node', [filePath], body.stdin ?? '', tempDir, 6000);

        return normalizeResult('typescript', 'local-typescript', compile, {
          stdout: run.stdout,
          stderr: run.stderr,
          code: run.exitCode ?? 1,
          time: run.time,
        });
      }

      case 'python': {
        const filePath = path.join(tempDir, 'main.py');
        await writeFile(filePath, body.code, 'utf8');
        const run = await runCommand('python', [filePath], body.stdin ?? '', tempDir, 6000);
        return normalizeResult('python', 'local-python', null, {
          stdout: run.stdout,
          stderr: run.stderr,
          code: run.exitCode ?? 1,
          time: run.time,
        });
      }

      case 'cpp': {
        const sourcePath = path.join(tempDir, 'main.cpp');
        const outputPath = path.join(tempDir, 'main.exe');
        await writeFile(sourcePath, body.code, 'utf8');

        const compileResult = await runCommand('g++', [sourcePath, '-o', outputPath], '', tempDir, 10000);
        const compile = {
          stdout: compileResult.stdout,
          stderr: compileResult.stderr,
        };

        if (compileResult.exitCode !== 0) {
          return normalizeResult('cpp', 'local-g++', compile, {
            stdout: '',
            stderr: '',
            code: compileResult.exitCode ?? 1,
            time: compileResult.time,
          });
        }

        const run = await runCommand(outputPath, [], body.stdin ?? '', tempDir, 6000);
        return normalizeResult('cpp', 'local-g++', compile, {
          stdout: run.stdout,
          stderr: run.stderr,
          code: run.exitCode ?? 1,
          time: run.time,
        });
      }

      case 'java': {
        const sourcePath = path.join(tempDir, `${baseName}.java`);
        await writeFile(sourcePath, body.code, 'utf8');

        const compileResult = await runCommand('javac', [sourcePath], '', tempDir, 10000);
        const compile = {
          stdout: compileResult.stdout,
          stderr: compileResult.stderr,
        };

        if (compileResult.exitCode !== 0) {
          return normalizeResult('java', 'local-javac', compile, {
            stdout: '',
            stderr: '',
            code: compileResult.exitCode ?? 1,
            time: compileResult.time,
          });
        }

        const run = await runCommand('java', ['-cp', tempDir, baseName], body.stdin ?? '', tempDir, 6000);
        return normalizeResult('java', 'local-java', compile, {
          stdout: run.stdout,
          stderr: run.stderr,
          code: run.exitCode ?? 1,
          time: run.time,
        });
      }

      case 'go': {
        const sourcePath = path.join(tempDir, 'main.go');
        await writeFile(sourcePath, body.code, 'utf8');
        const run = await runCommand('go', ['run', sourcePath], body.stdin ?? '', tempDir, 10000);
        return normalizeResult('go', 'local-go', null, {
          stdout: run.stdout,
          stderr: run.stderr,
          code: run.exitCode ?? 1,
          time: run.time,
        });
      }

      default:
        throw new Error(`Unsupported language: ${body.language}`);
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

async function getRuntimes(): Promise<Runtime[]> {
  const now = Date.now();
  if (runtimeCache && now - runtimeCache.ts < RUNTIME_TTL_MS) {
    return runtimeCache.data;
  }
  const res = await fetch(`${PISTON_BASE}/runtimes`);
  if (!res.ok) throw new Error('Failed to fetch runtimes');
  const data = (await res.json()) as Runtime[];
  runtimeCache = { data, ts: now };
  return data;
}

async function resolveRuntime(language: string, requested?: string): Promise<{ language: string; version: string }> {
  const runtimes = await getRuntimes();
  const candidates = runtimes.filter(r =>
    r.language.toLowerCase() === language.toLowerCase() ||
    (r.aliases ?? []).map(a => a.toLowerCase()).includes(language.toLowerCase())
  );
  if (!candidates.length) throw new Error(`Language not supported: ${language}`);

  let selected;
  if (requested) {
    selected = candidates.find(r => r.version === requested);
  }
  
  if (!selected) {
    selected = candidates.sort((a, b) => cmpSemver(b.version, a.version))[0];
  }

  return { language: selected.language, version: selected.version };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = req.body as ExecuteBody;

    const allowed = ['javascript', 'typescript', 'python', 'cpp', 'java', 'go'] as const;
    if (!allowed.includes(body.language)) {
      return res.status(400).json({ error: 'Unsupported language' });
    }
    if (!body.code || body.code.trim() === '') {
      return res.status(400).json({ error: 'Code is required' });
    }

    const inputLanguage = body.language;
    const runtime = await resolveRuntime(inputLanguage, body.version);
    const language = runtime.language;
    const version = runtime.version;
    const ext = EXT_MAP[inputLanguage] ?? 'txt';

    const payload = {
      language,
      version,
      files: [{ name: `main.${ext}`, content: body.code }],
      stdin: body.stdin ?? '',
      args: [],
      compile_timeout: 10000,
      run_timeout: 6000,
      compile_memory_limit: -1,
      run_memory_limit: -1,
    };

    console.log('Sending payload to Piston:', JSON.stringify(payload, null, 2));

    const pistonRes = await fetch(`${PISTON_BASE}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!pistonRes.ok) {
      const respText = await pistonRes.text();
      let detail = respText;
      try {
        const errJson = JSON.parse(respText);
        detail = errJson.message || respText;
      } catch {
        // ignore
      }
      console.error('Piston error:', respText);
      return res.status(502).json({ error: 'Execution failed', detail });
    }

    const data = await pistonRes.json();

    const result = normalizeResult(language, version, data.compile ?? null, data.run ?? null);

    return res.status(200).json(result);
  } catch (err: any) {
    if (isNetworkFailure(err)) {
      try {
        const localResult = await executeLocally(req.body as ExecuteBody);
        return res.status(200).json(localResult);
      } catch (localError: any) {
        return res.status(503).json({
          error: 'Execution service unavailable',
          detail: `Could not reach Piston at ${PISTON_BASE}, and local fallback failed: ${localError?.message ?? 'Unknown error'}`,
        });
      }
    }

    return res.status(500).json({ error: err?.message ?? 'Server error' });
  }
}
