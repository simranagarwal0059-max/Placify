const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const mentorshipController = require('../controllers/mentorship.controller');

const router = express.Router();

router.get('/mentors', authenticate, mentorshipController.getMentors);
router.get('/requests', authenticate, mentorshipController.getMentorshipRequests);
router.post('/requests', authenticate, mentorshipController.createMentorshipRequest);
router.patch('/requests/:id', authenticate, mentorshipController.updateMentorshipStatus);

module.exports = router;
