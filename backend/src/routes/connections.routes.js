const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const connectionController = require('../controllers/connection.controller');

const router = express.Router();

router.get('/', authenticate, connectionController.getConnections);
router.get('/dashboard-summary', authenticate, connectionController.getDashboardSummary);
router.get('/requests', authenticate, connectionController.getPendingRequests);
router.post('/request', authenticate, connectionController.sendConnectionRequest);
router.patch('/:id/respond', authenticate, connectionController.respondToRequest);
router.post('/follow', authenticate, connectionController.followUser);

module.exports = router;
