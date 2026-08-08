// pages/room/[id].tsx
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { io, Socket } from 'socket.io-client';
import RunBar, { ExecResult } from '@/components/RunBar';
import ConsolePanel from '@/components/ConsolePanel';
import { auth } from '@/lib/firebase';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

type User = { id: string; role: string; name: string };
type Message = { userId: string; text: string; name: string };


export default function RoomPage() {
  const router = useRouter();
  const { id: roomId } = router.query;

  const editorRef = useRef<any>(null);
  const socketRef = useRef<Socket | null>(null);

  const [code, setCode] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [typingUsers, setTypingUsers] = useState<Record<string, boolean>>({});
  const [isClient, setIsClient] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [language, setLanguage] = useState('javascript');
  const [execResult, setExecResult] = useState<ExecResult | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsClient(true);
    }
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setUserName(user.displayName || user.email?.split('@')[0] || 'Anonymous');
      } else {
        setUserName('Guest');
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isClient || typeof roomId !== 'string' || userName === null) return;

    const socket = io('https://code-collaborator-eudk.onrender.com');
    socketRef.current = socket;

    socket.emit('join-room', roomId, userName);

    socket.on('receive-code', (incomingCode: string) => setCode(incomingCode));
    socket.on('update-users', (userList: User[]) => setUsers(userList));
    socket.on('chat-message', (message: Message) => setMessages((prev) => [...prev, message]));
    socket.on('typing', ({ userId, isTyping }) => {
      setTypingUsers((prev) => ({ ...prev, [userId]: isTyping }));
    });
    

    return () => {
      socket.disconnect();
    };
  }, [isClient, roomId, userName]);

  const handleChange = (newCode: string | undefined) => {
    const safeCode = newCode ?? '';
    setCode(safeCode);
    if (typeof roomId === 'string') {
      socketRef.current?.emit('code-change', { roomId, code: safeCode });
    }
  };

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
  };

  const sendMessage = () => {
    if (
      newMessage.trim() &&
      typeof roomId === 'string' &&
      socketRef.current &&
      typeof socketRef.current.id === 'string'
    ) {
      socketRef.current.emit('chat-message', {
        roomId,
        userId: socketRef.current.id,
        name: userName || 'Guest',
        text: newMessage.trim(),
      });
      setMessages((prev) => [
        ...prev,
        {
          userId: socketRef.current!.id as string,
          name: userName || 'Guest',
          text: newMessage.trim(),
        },
      ]);
      setNewMessage('');
    }
  };

  const handleTyping = () => {
    if (typeof roomId !== 'string') return;
    socketRef.current?.emit('typing', {
      roomId,
      userId: socketRef.current.id,
      isTyping: true,
    });
    setTimeout(() => {
      socketRef.current?.emit('typing', {
        roomId,
        userId: socketRef.current.id,
        isTyping: false,
      });
    }, 1000);
  };

  if (!isClient || typeof roomId !== 'string') return null;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-950 text-white">
      <header className="flex items-center justify-between border-b border-white/10 bg-slate-950/80 px-4 py-3 backdrop-blur-xl">
        <h1 className="text-sm font-medium tracking-wide text-white/75">
          Room ID: <span className="font-semibold text-cyan-300">{roomId}</span>
        </h1>
        <div className="flex flex-wrap gap-2 text-sm">
          {users.map((user) => (
            <div key={user.id} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-white/85">
              {user.name} - {user.role === 'admin' ? 'Admin' : 'Editor'}
            </div>
          ))}
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1">
            <MonacoEditor
              height="100%"
              language={language}
              value={code}
              theme="vs-dark"
              onChange={handleChange}
              onMount={handleEditorDidMount}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                padding: { top: 20 },
                smoothScrolling: true,
                cursorBlinking: 'smooth',
              }}
            />
          </div>

          <div className="shrink-0 border-t border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <RunBar
              code={code}
              language={language}
              setLanguage={setLanguage}
              onResult={setExecResult}
            />
            <div className="mt-4 max-h-[28vh] overflow-auto">
              {execResult ? (
                <ConsolePanel result={execResult} />
              ) : (
                <div className="rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white/60">
                  Run code to see stdout and stderr here.
                </div>
              )}
            </div>
          </div>
        </div>

        

        <aside className="flex w-full flex-col border-l border-white/10 bg-slate-900/80 md:w-[360px]">
          <div className="border-b border-white/10 px-4 py-3 text-sm font-semibold tracking-wide text-white/80">
            Chat
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {messages.map((msg, i) => (
              <div key={i} className="text-sm">
                <span className="font-semibold text-cyan-300">{msg.name}</span>: {msg.text}
              </div>
            ))}
            {Object.entries(typingUsers).map(([uid, isTyping]) =>
              isTyping && uid !== socketRef.current?.id ? (
                <div key={uid} className="text-xs italic text-white/45">
                  {uid.slice(0, 5)} is typing...
                </div>
              ) : null
            )}
          </div>
          <div className="flex gap-2 border-t border-white/10 p-3">
            <input
              className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none placeholder:text-white/35 focus:border-cyan-400/30"
              type="text"
              placeholder="Type your message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => {
                handleTyping();
                if (e.key === 'Enter') sendMessage();
              }}
            />
            <button
              className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
              onClick={sendMessage}
            >
              Send
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
