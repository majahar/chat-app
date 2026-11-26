
const mongoose = require('mongoose');

const Conversation = require('../model/Conversation');
const Message = require('../model/Message');
const User = require('../model/User');

const isValidId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

// Create or get one-to-one conversation
const createOrGetConversation = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { receiverId } = req.body;

    if (!receiverId || !isValidId(receiverId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid receiverId is required'
      });
    }

    if (currentUserId === receiverId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot create a conversation with yourself'
      });
    }

    const receiver = await User.findById(receiverId).select('_id');

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found'
      });
    }

    const participants = [
      currentUserId,
      receiverId
    ].sort();

    const pairKey = participants.join('_');

    let conversation;

    try {
      conversation = await Conversation.findOneAndUpdate(
        { pairKey },
        {
          $setOnInsert: {
            participants,
            pairKey
          }
        },
        {
          new: true,
          upsert: true,
          setDefaultsOnInsert: true
        }
      );
    } catch (error) {
      // Another request may have created the same conversation.
      if (error.code !== 11000) {
        throw error;
      }

      conversation = await Conversation.findOne({ pairKey });
    }

    return res.status(200).json({
      success: true,
      message: 'Conversation retrieved successfully',
      conversation: {
        id: conversation._id.toString(),
        participants: conversation.participants.map(
          id => id.toString()
        ),
        createdAt: conversation.createdAt
      }
    });

  } catch (error) {
    console.error('Create conversation error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to create conversation'
    });
  }
};


// Get conversation message history
const getConversationMessages = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { conversationId } = req.params;

    if (!isValidId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid conversation ID'
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: currentUserId
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }

    // Fetch the latest 50 messages, then display them oldest first.
    const messages = await Message.find({
      conversation: conversationId
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('sender', 'name email profileImage')
      .populate('receiver', 'name email profileImage')
      .lean();

    messages.reverse();

    const formattedMessages = messages.map(message => ({
      id: message._id.toString(),
      conversationId: message.conversation.toString(),
      sender: {
        id: message.sender._id.toString(),
        name: message.sender.name
      },
      receiver: {
        id: message.receiver._id.toString(),
        name: message.receiver.name
      },
      content: message.content,
      readAt: message.readAt,
      createdAt: message.createdAt
    }));

    return res.status(200).json({
      success: true,
      message: 'Messages fetched successfully',
      count: formattedMessages.length,
      messages: formattedMessages
    });

  } catch (error) {
    console.error('Get messages error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch messages'
    });
  }
};

module.exports = {
  createOrGetConversation,
  getConversationMessages
};
