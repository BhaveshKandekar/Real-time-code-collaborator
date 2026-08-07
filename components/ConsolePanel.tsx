'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ExecResult } from './RunBar';

type Props = {
  result?: ExecResult | null;
};

export default function ConsolePanel({ result }: Props) {
  const [tab, setTab] = useState<'stdout' | 'stderr'>('stdout');

  const stdout = useMemo(() => result?.stdout ?? '', [result]);
  const stderr = useMemo(() => result?.stderr ?? '', [result]);

  useEffect(() => {
    if (result && !stdout && stderr) {
      setTab('stderr');
    } else if (result && stdout) {
      setTab('stdout');
    }
  }, [result, stdout, stderr]);

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-black/40">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-4 py-2">
        <div className="flex gap-2">
          <button
            className={`rounded px-3 py-1 text-sm transition-colors ${
              tab === 'stdout' ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white'
            }`}
            onClick={() => setTab('stdout')}
          >
            Stdout
          </button>
          <button
            className={`rounded px-3 py-1 text-sm transition-colors ${
              tab === 'stderr' ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white'
            }`}
            onClick={() => setTab('stderr')}
          >
            Stderr
          </button>
        </div>
        <div className="text-xs text-white/70">
          {result ? `${result.language}@${result.version} • exit ${result.exitCode ?? '-'} • ${result.time ?? '-'}s` : 'No run yet'}
        </div>
      </div>

      <pre className={`max-h-64 overflow-auto whitespace-pre-wrap p-4 text-sm ${
        tab === 'stdout' ? 'text-white' : 'text-red-300'
      }`}>
        {tab === 'stdout' ? (stdout || '— no output —') : (stderr || '— no errors —')}
      </pre>
    </div>
  );
}
