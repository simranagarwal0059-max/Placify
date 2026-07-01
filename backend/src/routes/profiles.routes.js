const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const profileController = require('../controllers/profile.controller');

const router = express.Router();

router.get('/alumni/directory', authenticate, profileController.searchAlumniDirectory);
router.get('/me', authenticate, profileController.getMyProfile);
router.put('/me', authenticate, profileController.updateMyProfile);
router.get('/user/:userId', authenticate, profileController.getProfileByUserId);

module.exports = router;
