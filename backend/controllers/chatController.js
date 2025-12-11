const db = require('../config/database');
const aiService = require('../services/ai');

class ChatController {
  /**
   * Create a new conversation
   */
  async createConversation(req, res) {
    try {
      const { walletAddress, title } = req.body;

      // Get or create user
      let user = await db.query(
        'SELECT * FROM users WHERE wallet_address = $1',
        [walletAddress]
      );

      if (user.rows.length === 0) {
        user = await db.query(
          'INSERT INTO users (wallet_address) VALUES ($1) RETURNING *',
          [walletAddress]
        );
      }

      const userId = user.rows[0].id;

      // Create conversation
      const result = await db.query(
        'INSERT INTO conversations (user_id, title, status) VALUES ($1, $2, $3) RETURNING *',
        [userId, title || 'New Token Design', 'active']
      );

      res.status(201).json({
        success: true,
        conversation: result.rows[0]
      });
    } catch (error) {
      console.error('Create conversation error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create conversation'
      });
    }
  }

  /**
   * Send a message and get AI response
   */
  async sendMessage(req, res) {
    try {
      const { conversationId, message } = req.body;

      // Save user message
      await db.query(
        'INSERT INTO messages (conversation_id, role, content) VALUES ($1, $2, $3)',
        [conversationId, 'user', message]
      );

      // Get conversation history
      const history = await db.query(
        'SELECT role, content FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC',
        [conversationId]
      );

      // Get AI response
      const aiResponse = await aiService.chatTokenDesign(
        message,
        history.rows
      );

      // Save AI message
      const aiMessage = await db.query(
        'INSERT INTO messages (conversation_id, role, content, metadata) VALUES ($1, $2, $3, $4) RETURNING *',
        [conversationId, 'assistant', aiResponse.content, JSON.stringify({ usage: aiResponse.usage })]
      );

      // Check if response contains token config
      const tokenConfig = aiService.extractTokenConfig(aiResponse.content);

      res.json({
        success: true,
        message: aiMessage.rows[0],
        tokenConfig: tokenConfig
      });
    } catch (error) {
      console.error('Send message error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process message'
      });
    }
  }

  /**
   * Get conversation history
   */
  async getConversation(req, res) {
    try {
      const { conversationId } = req.params;

      const conversation = await db.query(
        'SELECT * FROM conversations WHERE id = $1',
        [conversationId]
      );

      if (conversation.rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Conversation not found'
        });
      }

      const messages = await db.query(
        'SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC',
        [conversationId]
      );

      res.json({
        success: true,
        conversation: conversation.rows[0],
        messages: messages.rows
      });
    } catch (error) {
      console.error('Get conversation error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch conversation'
      });
    }
  }

  /**
   * Get all conversations for a user
   */
  async getUserConversations(req, res) {
    try {
      const { walletAddress } = req.params;

      const user = await db.query(
        'SELECT id FROM users WHERE wallet_address = $1',
        [walletAddress]
      );

      if (user.rows.length === 0) {
        return res.json({ success: true, conversations: [] });
      }

      const conversations = await db.query(
        `SELECT c.*, COUNT(m.id) as message_count
         FROM conversations c
         LEFT JOIN messages m ON c.id = m.conversation_id
         WHERE c.user_id = $1
         GROUP BY c.id
         ORDER BY c.updated_at DESC`,
        [user.rows[0].id]
      );

      res.json({
        success: true,
        conversations: conversations.rows
      });
    } catch (error) {
      console.error('Get user conversations error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch conversations'
      });
    }
  }
}

module.exports = new ChatController();
