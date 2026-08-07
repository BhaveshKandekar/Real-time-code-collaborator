'use client';

import { useRouter } from 'next/router';
import { useState } from 'react';
import { generateSixLetterId } from '@/lib/utils';

interface HeroProps {
  username: string | null;
}

export default function Hero({ username }: HeroProps) {
  const router = useRouter();
  const [roomId, setRoomId] = useState('');

  const handleCreateRoom = () => {
    const newRoomId = generateSixLetterId();
    router.push(`/room/${newRoomId}`);
  };

  const handleJoinRoom = () => {
    if (roomId.trim()) {
      router.push(`/room/${roomId.trim()}`);
    }
  };

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-24">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_35%),linear-gradient(135deg,#020617_0%,#0f172a_45%,#111827_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.045)_1px,transparent_0)] bg-[size:22px_22px] opacity-25" />
      <div className="absolute left-10 top-24 h-24 w-24 rounded-full bg-cyan-400/15 blur-3xl animate-pulse" />
      <div className="absolute right-10 top-1/2 h-40 w-40 rounded-full bg-indigo-500/15 blur-3xl animate-pulse" />

      <div className="relative z-10 mx-auto max-w-5xl text-center">
        {username && (
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-white/5 px-5 py-3 text-sm text-cyan-100 shadow-lg shadow-cyan-500/10 backdrop-blur">
            <span>Welcome back</span>
            <strong className="text-white">{username}</strong>
          </div>
        )}

        <div className="mx-auto mb-8 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 backdrop-blur">
          Real-time coding, chat, and execution in one room
        </div>

        <h1 className="bg-gradient-to-r from-white via-cyan-100 to-blue-200 bg-clip-text text-5xl font-black tracking-tight text-transparent sm:text-6xl lg:text-7xl">
          Code together
          <span className="block">without friction</span>
        </h1>

        <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-slate-300 sm:text-lg">
          Spin up a room, collaborate live, and run code instantly. CodeSync is designed to feel fast, focused, and
          polished on every screen.
        </p>

        <div className="mt-10 flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center">
          <button
            onClick={handleCreateRoom}
            className="rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-4 text-base font-semibold text-white shadow-xl shadow-blue-500/25 transition-transform hover:scale-[1.02] hover:shadow-blue-500/40"
          >
            Create New Room
          </button>

          <div className="flex w-full gap-3 rounded-2xl border border-white/10 bg-white/5 p-2 backdrop-blur sm:max-w-xl">
            <input
              type="text"
              placeholder="Enter Room ID to join..."
              className="min-w-0 flex-1 rounded-xl border border-transparent bg-slate-950/40 px-4 py-3 text-white placeholder:text-slate-400 outline-none ring-0 focus:border-cyan-400/30"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleJoinRoom();
              }}
            />
            <button
              onClick={handleJoinRoom}
              className="rounded-xl bg-white px-5 py-3 font-semibold text-slate-950 transition-transform hover:scale-[1.02]"
            >
              Join Room
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
