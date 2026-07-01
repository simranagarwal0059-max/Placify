const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { uploadLimiter } = require('../middleware/rateLimiter.middleware');
const { upload, uploadImage } = require('../controllers/upload.controller');

const router = express.Router();
router.post('/', authenticate, uploadLimiter, upload.single('file'), uploadImage);

module.exports = router;
