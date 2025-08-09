'use client';

import { auth, provider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';


import { Dispatch, SetStateAction } from 'react';

interface SignInButtonProps {
  onUserSet: Dispatch<SetStateAction<string | null>>;
}

export default function SignInButton({ onUserSet }: SignInButtonProps) {
  const handleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // 🔔 Send welcome email using your backend
      await fetch('/api/send-welcome-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, name: user.displayName }),
      });

      alert(`Welcome, ${user.displayName}`);
      onUserSet(user.displayName || user.email || null);
    } catch (error) {
      console.error('Google Sign-In failed', error);
      alert('Sign-in failed');
    }
  };

  return (
    <button
      onClick={handleSignIn}
      className="text-sm text-gray-400 hover:text-white underline"
    >
      Sign in with Google
    </button>
  );
}
