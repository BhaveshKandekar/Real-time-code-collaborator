'use client';

import { useState, Dispatch, SetStateAction } from 'react';
import Link from 'next/link';
import SignInButton from './SignInButton';

interface NavbarProps {
  username: string | null;
  onUserSet: Dispatch<SetStateAction<string | null>>;
}

export default function Navbar({ username, onUserSet }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSignOut = () => {
    onUserSet(null);
  };

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 shadow-lg shadow-blue-500/30">
              <span className="text-lg font-black text-white">C</span>
            </div>
            <span className="text-xl font-semibold tracking-tight text-white">CodeSync</span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <Link href="#features" className="text-sm text-white/70 transition-colors hover:text-white">
              Features
            </Link>
            <Link href="#how-it-works" className="text-sm text-white/70 transition-colors hover:text-white">
              How It Works
            </Link>
            <Link href="/AboutUs" className="text-sm text-white/70 transition-colors hover:text-white">
              About Us
            </Link>
          </div>

          <div className="hidden items-center gap-4 md:flex">
            {username ? (
              <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-3 py-2">
                <span className="text-sm text-white/90">Hi, {username}</span>
                <button
                  onClick={handleSignOut}
                  className="rounded-full bg-white/10 px-4 py-2 text-sm text-white transition-colors hover:bg-white/15"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <SignInButton onUserSet={onUserSet} />
            )}
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-white md:hidden"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="border-t border-white/10 pb-4 md:hidden">
            <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <Link href="#features" className="text-white/75 transition-colors hover:text-white">
                Features
              </Link>
              <Link href="#how-it-works" className="text-white/75 transition-colors hover:text-white">
                How It Works
              </Link>
              <Link href="/AboutUs" className="text-white/75 transition-colors hover:text-white">
                About Us
              </Link>
              {username ? (
                <button
                  onClick={handleSignOut}
                  className="mt-2 rounded-xl bg-white/10 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-white/15"
                >
                  Sign Out
                </button>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
