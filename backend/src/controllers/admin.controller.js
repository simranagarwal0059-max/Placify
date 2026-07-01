const User = require('../models/user.model');
const Post = require('../models/post.model');
const Community = require('../models/community.model');
const Referral = require('../models/referral.model');
const Event = require('../models/event.model');
const MentorshipRequest = require('../models/mentorshipRequest.model');
const ReferralApplication = require('../models/referralApplication.model');
const JobApplication = require('../models/jobApplication.model');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const USER_STATUSES = ['pending', 'active', 'suspended', 'verified'];

const getStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalAlumni,
      totalFaculty,
      activeUsers,
      communitiesCount,
      eventsCount,
      referralsCount,
      jobApplications,
      mentorshipSessions,
      referralsShared,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'alumni' }),
      User.countDocuments({ role: 'faculty' }),
      User.countDocuments({ status: 'active' }),
      Community.countDocuments(),
      Event.countDocuments(),
      Referral.countDocuments(),
      JobApplication.countDocuments(),
      MentorshipRequest.countDocuments({ status: 'completed' }),
      ReferralApplication.countDocuments({ status: 'referred' }),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalStudents,
          totalAlumni,
          totalFaculty,
          activeUsers,
          communitiesCount,
          eventsCount,
          referralsCount,
          jobApplications,
          mentorshipSessions,
          referralsShared,
          postsCount: await Post.countDocuments(),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const [users, total] = await Promise.all([
      User.find().skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments(),
    ]);
    res.json({ success: true, data: { users, pagination: buildPaginationMeta(page, limit, total) } });
  } catch (error) {
    next(error);
  }
};

const verifyAlumni = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'alumni') {
      return res.status(400).json({ success: false, message: 'Invalid alumni user' });
    }
    user.status = 'verified';
    await user.save();
    res.json({ success: true, message: 'Alumni verified', data: { user } });
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    if (!USER_STATUSES.includes(req.body.status)) {
      return res.status(400).json({ success: false, message: `Status must be one of: ${USER_STATUSES.join(', ')}` });
    }
    if (req.params.id === req.user._id.toString() && req.body.status === 'suspended') {
      return res.status(400).json({ success: false, message: 'You cannot suspend your own account' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
};

const getPendingAlumni = async (req, res, next) => {
  try {
    const alumni = await User.find({ role: 'alumni', status: 'pending' }).sort({ createdAt: -1 });
    res.json({ success: true, data: { alumni } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats, getAllUsers, verifyAlumni, updateUserStatus, getPendingAlumni };
