const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./users.routes');
const profileRoutes = require('./profiles.routes');
const postRoutes = require('./posts.routes');
const commentRoutes = require('./comments.routes');
const communityRoutes = require('./communities.routes');
const jobRoutes = require('./jobs.routes');
const referralRoutes = require('./referrals.routes');
const eventRoutes = require('./events.routes');
const messageRoutes = require('./messages.routes');
const notificationRoutes = require('./notifications.routes');
const adminRoutes = require('./admin.routes');
const mentorshipRoutes = require('./mentorship.routes');
const connectionsRoutes = require('./connections.routes');
const resourcesRoutes = require('./resources.routes');
const uploadRoutes = require('./upload.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/profiles', profileRoutes);
router.use('/posts', postRoutes);
router.use('/comments', commentRoutes);
router.use('/connections', connectionsRoutes);
router.use('/communities', communityRoutes);
router.use('/jobs', jobRoutes);
router.use('/referrals', referralRoutes);
router.use('/events', eventRoutes);
router.use('/messages', messageRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);
router.use('/mentorship', mentorshipRoutes);
router.use('/resources', resourcesRoutes);
router.use('/upload', uploadRoutes);

module.exports = router;
