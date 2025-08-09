const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const server = http.createServer(app);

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

// ✅ In-memory room-user tracking
const rooms = {};

io.on('connection', (socket) => {
  console.log(`🔌 User connected: ${socket.id}`);

  socket.on('join-room', (roomId) => {
    socket.join(roomId);

    // If room doesn't exist, initialize it
    if (!rooms[roomId]) {
      rooms[roomId] = [];
    }

    // Assign role: first user is admin, others are editors
    const role = rooms[roomId].length === 0 ? 'admin' : 'editor';

    const user = { id: socket.id, role };
    rooms[roomId].push(user);

    console.log(`🚪 ${socket.id} joined room ${roomId} as ${role}`);
    console.log('👥 Users in room:', rooms[roomId]);

    // Notify everyone in the room
    io.to(roomId).emit('update-users', rooms[roomId]);
  });

  socket.on('code-change', ({ roomId, code }) => {
    // Broadcast code to everyone except sender
    socket.to(roomId).emit('receive-code', code);
  });

  // Store typing state
const typingUsers = {};

socket.on('chat-message', ({ roomId, userId, text }) => {
  socket.to(roomId).emit('chat-message', { userId, text });
});

socket.on('typing', ({ roomId, userId, isTyping }) => {
  typingUsers[userId] = isTyping;
  socket.to(roomId).emit('typing', { userId, isTyping });
});


  socket.on('disconnect', () => {
    console.log(`❌ User disconnected: ${socket.id}`);

    for (const roomId in rooms) {
      // Remove disconnected user from all rooms
      rooms[roomId] = rooms[roomId].filter((user) => user.id !== socket.id);

      // Broadcast updated user list
      io.to(roomId).emit('update-users', rooms[roomId]);
    }
  });
});

// ✅ Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 WebSocket server running on http://localhost:${PORT}`);
});
