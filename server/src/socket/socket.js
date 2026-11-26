
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const Conversation = require('../model/Conversation');
const Message = require('../model/Message');

const initializeSocket = (io) => {

  // Authenticate Socket.IO connection
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error('Authentication token required'));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      socket.data.userId = decoded.userId;

      next();

    } catch (error) {
      next(new Error('Invalid or expired token'));
    }
  });


  io.on('connection', (socket) => {

    const userId = socket.data.userId;

    console.log('Socket connected:', userId);

    // Join a conversation room after verifying membership
    socket.on('joinConversation', async (conversationId, callback) => {
      try {
        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
          throw new Error('Invalid conversation ID');
        }

        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: userId
        }).select('_id');

        if (!conversation) {
          throw new Error('Conversation access denied');
        }

        socket.join(conversationId);

        if (typeof callback === 'function') {
          callback({
            success: true,
            conversationId
          });
        }

      } catch (error) {
        if (typeof callback === 'function') {
          callback({
            success: false,
            message: error.message
          });
        }
      }
    });


    // Leave a conversation room
    socket.on('leaveConversation', (conversationId) => {
      if (typeof conversationId === 'string') {
        socket.leave(conversationId);
      }
    });


    // Send message
    socket.on('sendMessage', async (payload, callback) => {
      try {
        const { conversationId, content } = payload || {};

        if (
          !mongoose.Types.ObjectId.isValid(conversationId)
        ) {
          throw new Error('Invalid conversation ID');
        }

        if (
          typeof content !== 'string' ||
          !content.trim() ||
          content.trim().length > 5000
        ) {
          throw new Error('Message must contain 1–5000 characters');
        }

        // Verify that sender belongs to this conversation.
        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: userId
        });

        if (!conversation) {
          throw new Error('You are not a participant in this conversation');
        }

        const receiverId = conversation.participants.find(
          participant => participant.toString() !== userId
        );

        if (!receiverId) {
          throw new Error('Receiver not found');
        }

        // Persist message before broadcasting.
        const message = await Message.create({
          conversation: conversationId,
          sender: userId,
          receiver: receiverId,
          content: content.trim()
        });

        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'name email profileImage')
          .populate('receiver', 'name email profileImage')
          .lean();

        const formattedMessage = {
          id: populatedMessage._id.toString(),
          conversationId: populatedMessage.conversation.toString(),
          sender: {
            id: populatedMessage.sender._id.toString(),
            name: populatedMessage.sender.name
          },
          receiver: {
            id: populatedMessage.receiver._id.toString(),
            name: populatedMessage.receiver.name
          },
          content: populatedMessage.content,
          readAt: populatedMessage.readAt,
          createdAt: populatedMessage.createdAt
        };

        // Broadcast to all sockets in the conversation room.
        io.to(conversationId).emit(
          'newMessage',
          formattedMessage
        );

        if (typeof callback === 'function') {
          callback({
            success: true,
            message: formattedMessage
          });
        }

      } catch (error) {
        console.error('Send message error:', error.message);

        if (typeof callback === 'function') {
          callback({
            success: false,
            message: error.message || 'Unable to send message'
          });
        }
      }
    });


    socket.on('disconnect', () => {
      console.log('Socket disconnected:', userId);
    });

  });

  return io;
};

module.exports = initializeSocket;
