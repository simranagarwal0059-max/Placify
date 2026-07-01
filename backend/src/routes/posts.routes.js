const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const postController = require('../controllers/post.controller');

const router = express.Router();

router.get('/', authenticate, postController.getPosts);
router.post('/', authenticate, postController.createPost);
router.delete('/:id', authenticate, postController.deletePost);
router.post('/:id/like', authenticate, postController.toggleLike);
router.post('/:id/share', authenticate, postController.sharePost);

module.exports = router;
