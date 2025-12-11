const express = require('express');
const router = express.Router();
const tokenController = require('../controllers/tokenController');

// Create new token record
router.post('/', tokenController.createToken);

// Get all tokens
router.get('/', tokenController.getAllTokens);

// Get tokens by owner
router.get('/owner/:ownerAddress', tokenController.getTokensByOwner);

// Get token by address
router.get('/:tokenAddress', tokenController.getTokenByAddress);

// Generate marketing content for token
router.post('/:tokenAddress/marketing', tokenController.generateMarketing);

module.exports = router;
