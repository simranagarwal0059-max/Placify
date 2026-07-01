const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const commentController = require('../controllers/comment.controller');

const router = express.Router();

router.get('/post/:postId', authenticate, commentController.getCommentsByPost);
router.post('/', authenticate, commentController.createComment);

module.exports = router;
