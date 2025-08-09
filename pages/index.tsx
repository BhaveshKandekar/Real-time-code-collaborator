// pages/index.tsx
import { useRouter } from 'next/router';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Head from 'next/head';
import SignInButton from '@/components/SignInButton';

export default function Home() {
  const router = useRouter();
  const [roomId, setRoomId] = useState('');
  const [username, setUsername] = useState<string | null>(null);

  const handleCreateRoom = () => {
    const newRoomId = uuidv4();
    router.push(`/room/${newRoomId}`);
  };

  const handleJoinRoom = () => {
    if (roomId.trim()) {
      router.push(`/room/${roomId.trim()}`);
    }
  };

  return (
    <>
      <Head>
        <title>CodeSync - Real-Time Code Collaboration</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-[#020024] via-[#090979] to-[#00d4ff] text-white font-sans">
        <div className="flex flex-col items-center justify-center min-h-screen px-4 py-20">
          <div className="text-center max-w-2xl">
            <h1 className="text-5xl md:text-6xl font-extrabold mb-4">🚀 CodeSync</h1>
            <p className="text-gray-200 text-lg mb-2">
              Collaborate live. Share code. Chat. Real-time coding made simple.
            </p>

            {username && (
              <p className="text-green-300 text-md mb-4">
                👋 Welcome, <strong>{username}</strong>!
              </p>
            )}

            <div className="space-y-4 w-full">
              <button
                onClick={handleCreateRoom}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded transition shadow-md"
              >
                🔧 Create New Room
              </button>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Room ID"
                  className="flex-1 px-4 py-2 rounded bg-gray-800 border border-gray-700 outline-none"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                />
                <button
                  onClick={handleJoinRoom}
                  className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded"
                >
                  Join
                </button>
              </div>

              <div className="text-center mt-6">
                {!username && <SignInButton onUserSet={setUsername} />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
