const express = require('express');
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', authenticate, userController.getUsers);
router.get('/:id', authenticate, userController.getUserById);

module.exports = router;
