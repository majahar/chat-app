
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
  createOrGetConversation,
  getConversationMessages
} = require('../controller/conversation.controller');

// Create or retrieve conversation
router.post(
  '/',
  authMiddleware,
  createOrGetConversation
);

// Get conversation history
router.get(
  '/:conversationId/messages',
  authMiddleware,
  getConversationMessages
);

module.exports = router;
