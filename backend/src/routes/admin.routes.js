const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { permit } = require('../middleware/role.middleware');
const adminController = require('../controllers/admin.controller');

const router = express.Router();

router.use(authenticate, permit('admin'));

router.get('/stats', adminController.getStats);
router.get('/users', adminController.getAllUsers);
router.get('/alumni/pending', adminController.getPendingAlumni);
router.patch('/users/:id/verify-alumni', adminController.verifyAlumni);
router.patch('/users/:id/status', adminController.updateUserStatus);

module.exports = router;
