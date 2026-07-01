const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const jobController = require('../controllers/job.controller');

const router = express.Router();

router.get('/', authenticate, jobController.getJobs);
router.post('/', authenticate, jobController.createJob);
router.post('/:id/apply', authenticate, jobController.applyToJob);
router.post('/:id/save', authenticate, jobController.toggleSaveJob);
router.get('/applications/me', authenticate, jobController.getMyApplications);

module.exports = router;
