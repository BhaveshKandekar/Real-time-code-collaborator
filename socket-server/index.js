const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const axios = require('axios');

require("dotenv").config();
const app = express();
const server = http.createServer(app);

app.use(express.json());

// ✅ Allow CORS for frontend
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// ✅ Connect MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected to socket server'))
  .catch((err) => console.error('❌ MongoDB connection failed:', err));

/* ------------------------------
   In-memory room-user tracking
--------------------------------*/
const rooms = {};
const typingUsers = {};

io.on('connection', (socket) => {
  console.log(`🔌 User connected: ${socket.id}`);

  // Join room with role assignment
  socket.on('join-room', (roomId, userName) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      rooms[roomId] = [];
    }

    const role = rooms[roomId].length === 0 ? 'admin' : 'editor';
    const displayName = (userName && userName.trim()) ? userName : `User_${socket.id.slice(0, 5)}`;
    const user = { id: socket.id, role, name: displayName };
    rooms[roomId].push(user);

    console.log(`🚪 ${displayName} (${socket.id}) joined room ${roomId} as ${role}`);
    io.to(roomId).emit('update-users', rooms[roomId]);
  });

  // Collaborative code sharing
  socket.on('code-change', ({ roomId, code }) => {
    socket.to(roomId).emit('receive-code', code);
  });

  // Chat feature
  socket.on('chat-message', ({ roomId, userId, name, text }) => {
    socket.to(roomId).emit('chat-message', { userId, name, text });
  });

  // Typing indicator
  socket.on('typing', ({ roomId, userId, isTyping }) => {
    typingUsers[userId] = isTyping;
    socket.to(roomId).emit('typing', { userId, isTyping });
  });

  // Disconnect cleanup
  socket.on('disconnect', () => {
    console.log(`❌ User disconnected: ${socket.id}`);
    for (const roomId in rooms) {
      rooms[roomId] = rooms[roomId].filter((user) => user.id !== socket.id);
      io.to(roomId).emit('update-users', rooms[roomId]);
    }
  });
});

/* ------------------------------
   Run Code Execution (Piston API)
--------------------------------*/
app.post('/run', async (req, res) => {
  const { code, language } = req.body;
  try {
    const PISTON_EXEC_URL = process.env.PISTON_URL 
      ? `${process.env.PISTON_URL}/execute` 
      : 'http://localhost:2000/api/v2/piston/execute';
    
    const result = await axios.post(PISTON_EXEC_URL, {
      language,
      version: '*', // use latest
      files: [
        {
          name: 'main',
          content: code,
        },
      ],
    });

    const runResult = result.data.run;

    res.json({
      output: runResult.stdout || runResult.stderr || 'No output',
    });
  } catch (err) {
    console.error('❌ Execution failed:', err.message);
    res.status(500).json({ error: 'Execution failed' });
  }
});

/* ------------------------------
   Start Server
--------------------------------*/
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 WebSocket server running on http://localhost:${PORT}`);
});
