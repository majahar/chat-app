
require('dotenv').config();

const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');

const { Server } = require('socket.io');

const initializeSocket = require('./socket/socket');

const authRoutes = require('./router/authRoutes');
const userRoutes = require('./router/userRoutes');
const conversationRoutes = require('./router/conversationRoutes');

const app = express();

// app.use(cors({
//   origin: process.env.CLIENT_URL || 'http://localhost:4200',
//   methods: ['GET', 'POST', 'PUT', 'DELETE'],
//   credentials: true
// }));
app.use(cors());

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/conversations', conversationRoutes);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'MEAN Chat API is running'
  });
});

// Create HTTP server
const server = http.createServer(app);

// Attach Socket.IO
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:4200',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Initialize socket events
initializeSocket(io);

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully');

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log('Socket.IO initialized');
    });
  })
  .catch(error => {
    console.error('MongoDB connection failed:', error);
    process.exit(1);
  });
