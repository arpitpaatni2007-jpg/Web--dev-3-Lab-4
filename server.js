// Name: Arpit Patni
// Roll No: 2501730111
// Web Dev III - Lab 4: Secure Connect and Communication Platform
require('dotenv').config();

const express = require('express');
const http = require('http');
const path = require('path');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const notesRoutes = require('./routes/notes');
const adminRoutes = require('./routes/admin');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// middlewares
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // chat page

// routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/admin', adminRoutes);

// ---------- Socket.IO (real time chat) ----------

// only users with a valid token can connect to the chat
io.use((socket, next) => {
  const token = socket.handshake.auth.token;

  if (!token) {
    return next(new Error('No token provided'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.username = decoded.username;
    next();
  } catch (err) {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // user joins a room (default room is general)
  socket.on('joinRoom', (room) => {
    room = room || 'general';
    socket.join(room);
    socket.room = room;
    console.log(socket.id + ' joined room ' + room);

    io.to(room).emit('systemMessage', socket.username + ' joined ' + room);
  });

  // user sends a message to his room
  socket.on('chatMessage', (text) => {
    const room = socket.room || 'general';
    console.log('[' + room + '] ' + socket.username + ': ' + text);

    io.to(room).emit('chatMessage', {
      username: socket.username,
      text: text,
      time: new Date().toLocaleTimeString()
    });
  });

  // show typing to other users in the room
  socket.on('typing', () => {
    socket.to(socket.room || 'general').emit('typing', socket.username);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    if (socket.room) {
      io.to(socket.room).emit('systemMessage', socket.username + ' left the chat');
    }
  });
});

// ---------- start server ----------
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log('[server] listening on http://localhost:' + PORT);
  });
});
