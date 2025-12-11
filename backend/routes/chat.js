const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

// Create new conversation
router.post('/conversations', chatController.createConversation);

// Send message and get AI response
router.post('/messages', chatController.sendMessage);

// Get conversation by ID
router.get('/conversations/:conversationId', chatController.getConversation);

// Get all conversations for a user
router.get('/users/:walletAddress/conversations', chatController.getUserConversations);

module.exports = router;
