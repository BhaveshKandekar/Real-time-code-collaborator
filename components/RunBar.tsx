'use client';

import { useState } from 'react';

type Props = {
  code: string;
  language: string;
  setLanguage: (lang: string) => void;
  onResult: (r: ExecResult) => void;
  disabled?: boolean;
};

export type ExecResult = {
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

export const LANGS = [
  { id: 'javascript', label: 'JavaScript (Node)' },
  { id: 'typescript', label: 'TypeScript (ts-node)' },
  { id: 'python', label: 'Python' },
  { id: 'cpp', label: 'C++ (GCC)' },
  { id: 'java', label: 'Java' },
  { id: 'go', label: 'Go' },
] as const;

export default function RunBar({
  code,
  language,
  setLanguage,
  onResult,
  disabled,
}: Props) {
  const [stdin, setStdin] = useState('');
  const [isRunning, setIsRunning] = useState(false);

  async function handleRun() {
    try {
      setIsRunning(true);
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, code, stdin }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || data.error || `Server responded with ${res.status}`);
      }

      onResult(data);
    } catch (e: any) {
      onResult({
        language,
        version: 'error',
        stdout: '',
        stderr: e.message || String(e),
        exitCode: 1,
        time: 0,
        output: '',
        compile: null,
        run: null,
      });
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <div className="w-full rounded-xl border border-white/10 bg-white/5 p-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-white outline-none focus:ring-2 focus:ring-cyan-500"
          disabled={disabled || isRunning}
        >
          {LANGS.map((lang) => (
            <option key={lang.id} value={lang.id}>
              {lang.label}
            </option>
          ))}
        </select>

        <input
          value={stdin}
          onChange={(e) => setStdin(e.target.value)}
          placeholder="Optional STDIN"
          className="flex-1 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-white outline-none placeholder:text-white/50 focus:ring-2 focus:ring-cyan-500"
          disabled={disabled || isRunning}
        />

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={handleRun}
            className="rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700 active:scale-95 disabled:opacity-60"
            disabled={disabled || isRunning || !code.trim()}
          >
            {isRunning ? (
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Running...
              </span>
            ) : (
              'Run Code'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
