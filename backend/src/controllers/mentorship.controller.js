const MentorshipRequest = require('../models/mentorshipRequest.model');
const Profile = require('../models/profile.model');
const User = require('../models/user.model');
const { createNotification } = require('../utils/notify');

const MENTORSHIP_STATUSES = ['pending', 'accepted', 'scheduled', 'completed', 'rejected'];

const getMentors = async (req, res, next) => {
  try {
    const mentors = await Profile.find({ mentorshipAvailable: true, role: 'alumni' })
      .populate('user', 'name email role batchYear');
    res.json({ success: true, data: { mentors } });
  } catch (error) {
    next(error);
  }
};

const getMentorshipRequests = async (req, res, next) => {
  try {
    const filter = req.user.role === 'alumni'
      ? { mentor: req.user._id }
      : { student: req.user._id };

    const requests = await MentorshipRequest.find(filter)
      .populate('student', 'name email role')
      .populate('mentor', 'name email role')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: { requests } });
  } catch (error) {
    next(error);
  }
};

const createMentorshipRequest = async (req, res, next) => {
  try {
    const { mentorId, subject, message } = req.body;
    if (!mentorId || !subject) {
      return res.status(400).json({ success: false, message: 'mentorId and subject are required' });
    }

    const mentor = await User.findOne({ _id: mentorId, role: 'alumni' });
    if (!mentor) {
      return res.status(404).json({ success: false, message: 'Mentor not found' });
    }

    const existing = await MentorshipRequest.findOne({
      student: req.user._id,
      mentor: mentorId,
      status: { $in: ['pending', 'accepted', 'scheduled'] },
    });
    if (existing) {
      return res.status(409).json({ success: false, message: 'You already have an active request with this mentor' });
    }

    const request = await MentorshipRequest.create({
      student: req.user._id,
      mentor: mentorId,
      subject,
      message,
    });

    await createNotification({
      recipient: mentorId,
      actor: req.user._id,
      type: 'mentor',
      title: 'New mentorship request',
      body: `${req.user.name} requested mentorship`,
      reference: request._id,
      referenceModel: 'MentorshipRequest',
      io: req.app.get('io'),
    });

    res.status(201).json({ success: true, data: { request } });
  } catch (error) {
    next(error);
  }
};

const updateMentorshipStatus = async (req, res, next) => {
  try {
    const request = await MentorshipRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    const isMentor = request.mentor.toString() === req.user._id.toString();
    const isStudent = request.student.toString() === req.user._id.toString();
    if (!isMentor && !isStudent && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    if (req.body.status) {
      if (!MENTORSHIP_STATUSES.includes(req.body.status)) {
        return res.status(400).json({ success: false, message: `Status must be one of: ${MENTORSHIP_STATUSES.join(', ')}` });
      }
      request.status = req.body.status;
    }
    if (req.body.scheduledAt) request.scheduledAt = req.body.scheduledAt;
    if (req.body.feedback) request.feedback = req.body.feedback;
    if (req.body.rating !== undefined) {
      const rating = Number(req.body.rating);
      if (Number.isNaN(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ success: false, message: 'Rating must be a number between 1 and 5' });
      }
      request.rating = rating;
    }
    await request.save();

    const notifyRecipient = isMentor ? request.student : request.mentor;
    await createNotification({
      recipient: notifyRecipient,
      actor: req.user._id,
      type: 'mentor',
      title: 'Mentorship update',
      body: `Mentorship request is now ${request.status}`,
      reference: request._id,
      referenceModel: 'MentorshipRequest',
      io: req.app.get('io'),
    });

    res.json({ success: true, data: { request } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMentors, getMentorshipRequests, createMentorshipRequest, updateMentorshipStatus };
