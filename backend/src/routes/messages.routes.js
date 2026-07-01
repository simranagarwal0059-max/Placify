const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const messageController = require('../controllers/message.controller');

const router = express.Router();

router.get('/conversations', authenticate, messageController.getConversations);
router.post('/conversations', authenticate, messageController.createConversation);
router.get('/conversations/:id', authenticate, messageController.getMessages);
router.post('/conversations/:id', authenticate, messageController.sendMessage);

module.exports = router;
