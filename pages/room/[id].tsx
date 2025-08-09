import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { io, Socket } from 'socket.io-client';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

type User = { id: string; role: string };
type Message = { userId: string; text: string };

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

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsClient(true);
    }
  }, []);

  useEffect(() => {
    if (!isClient || typeof roomId !== 'string') return;

    const socket = io('http://localhost:3001');
    socketRef.current = socket;

    socket.emit('join-room', roomId);

    socket.on('receive-code', (incomingCode: string) => setCode(incomingCode));
    socket.on('update-users', (userList: User[]) => setUsers(userList));
    socket.on('chat-message', (message: Message) =>
      setMessages((prev) => [...prev, message])
    );
    socket.on('typing', ({ userId, isTyping }) => {
      setTypingUsers((prev) => ({ ...prev, [userId]: isTyping }));
    });

    return () => {
      socket.disconnect();
    };
  }, [isClient, roomId]);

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
        text: newMessage.trim(),
      });
      setMessages((prev) => [
        ...prev,
        { userId: socketRef.current!.id as string, text: newMessage.trim() },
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
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="p-4 bg-gray-800 shadow-md flex justify-between items-center">
        <h1 className="text-lg font-semibold">Room ID: <span className="text-yellow-400">{roomId}</span></h1>
        <div className="flex space-x-4 text-sm">
          {users.map((user) => (
            <div key={user.id} className="bg-gray-700 px-2 py-1 rounded">
              {user.id.slice(0, 5)} - {user.role === 'admin' ? '👑 Admin' : 'Editor'}
            </div>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 flex-col md:flex-row overflow-hidden">
        {/* Code Editor */}
        <div className="flex-1 h-[50vh] md:h-auto">
          <MonacoEditor
            height="100%"
            language="javascript"
            value={code}
            theme="vs-dark"
            onChange={handleChange}
            onMount={handleEditorDidMount}
          />
        </div>

        {/* Chat Section */}
        <div className="w-full md:w-1/3 bg-gray-800 border-t md:border-t-0 md:border-l border-gray-700 flex flex-col">
          <div className="p-3 border-b border-gray-700 text-lg font-medium">💬 Chat</div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.map((msg, i) => (
              <div key={i} className="text-sm">
                <span className="font-semibold text-blue-400">{msg.userId.slice(0, 5)}</span>: {msg.text}
              </div>
            ))}
            {Object.entries(typingUsers).map(([uid, isTyping]) =>
              isTyping && uid !== socketRef.current?.id ? (
                <div key={uid} className="text-xs italic text-gray-400">
                  {uid.slice(0, 5)} is typing...
                </div>
              ) : null
            )}
          </div>
          <div className="p-3 border-t border-gray-700 flex gap-2">
            <input
              className="flex-1 bg-gray-700 px-3 py-2 rounded text-sm outline-none"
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
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm"
              onClick={sendMessage}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
