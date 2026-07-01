const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const referralController = require('../controllers/referral.controller');

const router = express.Router();

router.get('/', authenticate, referralController.getReferrals);
router.post('/', authenticate, referralController.createReferral);
router.post('/:id/apply', authenticate, referralController.applyToReferral);
router.get('/applications/me', authenticate, referralController.getMyReferralApplications);
router.patch('/applications/:id/status', authenticate, referralController.updateReferralApplicationStatus);

module.exports = router;
