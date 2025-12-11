const db = require('../config/database');
const aiService = require('../services/ai');

class TokenController {
  /**
   * Create a new token record
   */
  async createToken(req, res) {
    try {
      const {
        tokenAddress,
        name,
        symbol,
        initialSupply,
        maxSupply,
        decimals,
        ownerAddress,
        network,
        txHash
      } = req.body;

      // Get or create user
      let user = await db.query(
        'SELECT * FROM users WHERE wallet_address = $1',
        [ownerAddress]
      );

      if (user.rows.length === 0) {
        user = await db.query(
          'INSERT INTO users (wallet_address) VALUES ($1) RETURNING *',
          [ownerAddress]
        );
      }

      const userId = user.rows[0].id;

      // Create token record
      const result = await db.query(
        `INSERT INTO tokens
        (token_address, name, symbol, initial_supply, max_supply, decimals, owner_address, user_id, network, tx_hash)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *`,
        [tokenAddress, name, symbol, initialSupply, maxSupply, decimals, ownerAddress, userId, network, txHash]
      );

      res.status(201).json({
        success: true,
        token: result.rows[0]
      });
    } catch (error) {
      console.error('Create token error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create token record'
      });
    }
  }

  /**
   * Get all tokens
   */
  async getAllTokens(req, res) {
    try {
      const result = await db.query(
        'SELECT * FROM tokens ORDER BY created_at DESC'
      );

      res.json({
        success: true,
        tokens: result.rows
      });
    } catch (error) {
      console.error('Get all tokens error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch tokens'
      });
    }
  }

  /**
   * Get tokens by owner
   */
  async getTokensByOwner(req, res) {
    try {
      const { ownerAddress } = req.params;

      const result = await db.query(
        'SELECT * FROM tokens WHERE owner_address = $1 ORDER BY created_at DESC',
        [ownerAddress]
      );

      res.json({
        success: true,
        tokens: result.rows
      });
    } catch (error) {
      console.error('Get tokens by owner error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch tokens'
      });
    }
  }

  /**
   * Get token by address
   */
  async getTokenByAddress(req, res) {
    try {
      const { tokenAddress } = req.params;

      const result = await db.query(
        'SELECT * FROM tokens WHERE token_address = $1',
        [tokenAddress]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Token not found'
        });
      }

      // Get marketing content
      const marketing = await db.query(
        'SELECT * FROM marketing_content WHERE token_id = $1',
        [result.rows[0].id]
      );

      res.json({
        success: true,
        token: result.rows[0],
        marketing: marketing.rows
      });
    } catch (error) {
      console.error('Get token by address error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch token'
      });
    }
  }

  /**
   * Generate marketing content for token
   */
  async generateMarketing(req, res) {
    try {
      const { tokenAddress } = req.params;
      const { tokenConfig } = req.body;

      // Get token
      const token = await db.query(
        'SELECT * FROM tokens WHERE token_address = $1',
        [tokenAddress]
      );

      if (token.rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Token not found'
        });
      }

      // Generate marketing content using AI
      const marketing = await aiService.generateMarketingContent(
        tokenConfig || token.rows[0]
      );

      // Save marketing content
      const savedContent = [];

      for (const [type, content] of Object.entries(marketing)) {
        const result = await db.query(
          'INSERT INTO marketing_content (token_id, content_type, content, metadata) VALUES ($1, $2, $3, $4) RETURNING *',
          [token.rows[0].id, type, JSON.stringify(content), JSON.stringify({ generated_at: new Date() })]
        );
        savedContent.push(result.rows[0]);
      }

      res.json({
        success: true,
        marketing: savedContent
      });
    } catch (error) {
      console.error('Generate marketing error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate marketing content'
      });
    }
  }
}

module.exports = new TokenController();
