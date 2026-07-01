const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const eventController = require('../controllers/event.controller');

const router = express.Router();

router.get('/', authenticate, eventController.getEvents);
router.post('/', authenticate, eventController.createEvent);
router.post('/:id/register', authenticate, eventController.registerForEvent);
router.get('/registrations/me', authenticate, eventController.getMyRegistrations);

module.exports = router;
