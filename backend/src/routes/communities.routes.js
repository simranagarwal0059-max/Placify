const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const communityController = require('../controllers/community.controller');

const router = express.Router();

router.get('/', authenticate, communityController.getCommunities);
router.post('/', authenticate, communityController.createCommunity);
router.post('/:id/join', authenticate, communityController.joinCommunity);
router.post('/:id/leave', authenticate, communityController.leaveCommunity);
router.get('/:id/members', authenticate, communityController.getCommunityMembers);

module.exports = router;
