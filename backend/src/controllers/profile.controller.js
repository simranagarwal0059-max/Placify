const Profile = require('../models/profile.model');
const User = require('../models/user.model');
const { escapeRegex } = require('../utils/sanitize');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const getOrCreateProfile = async (user) => {
  let profile = await Profile.findOne({ user: user._id });
  if (!profile) {
    profile = await Profile.create({ user: user._id, role: user.role });
    user.profile = profile._id;
    await user.save();
  }
  return profile;
};

const getMyProfile = async (req, res, next) => {
  try {
    const profile = await getOrCreateProfile(req.user);
    await profile.populate('user', 'name email role status enrollmentNumber batchYear');
    res.json({ success: true, data: { profile } });
  } catch (error) {
    next(error);
  }
};

const getProfileByUserId = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.params.userId })
      .populate('user', 'name email role status enrollmentNumber batchYear');
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }
    res.json({ success: true, data: { profile } });
  } catch (error) {
    next(error);
  }
};

const updateMyProfile = async (req, res, next) => {
  try {
    const profile = await getOrCreateProfile(req.user);
    const fields = [
      'photo', 'coverImage', 'department', 'course', 'year', 'skills', 'projects',
      'achievements', 'socialLinks', 'company', 'designation', 'experienceYears',
      'location', 'mentorshipAvailable', 'researchAreas', 'publications', 'privacy',
    ];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) profile[field] = req.body[field];
    });
    await profile.save();
    res.json({ success: true, message: 'Profile updated', data: { profile } });
  } catch (error) {
    next(error);
  }
};

const searchAlumniDirectory = async (req, res, next) => {
  try {
    const { company, location, department, batchYear, q } = req.query;
    const { page, limit, skip } = getPagination(req.query);
    const filter = { role: 'alumni' };
    // User-supplied text is regex-escaped before use — otherwise regex metacharacters
    // (e.g. nested quantifiers) let a caller trigger catastrophic backtracking (ReDoS).
    if (company && typeof company === 'string') filter.company = new RegExp(escapeRegex(company), 'i');
    if (location && typeof location === 'string') filter.location = new RegExp(escapeRegex(location), 'i');
    if (department && typeof department === 'string') filter.department = new RegExp(escapeRegex(department), 'i');
    if (q && typeof q === 'string') {
      const safeQ = escapeRegex(q);
      filter.$or = [
        { company: new RegExp(safeQ, 'i') },
        { designation: new RegExp(safeQ, 'i') },
        { location: new RegExp(safeQ, 'i') },
        { department: new RegExp(safeQ, 'i') },
      ];
    }
    if (batchYear && !Number.isNaN(Number(batchYear))) {
      // `batchYear` lives on User, not Profile — resolve matching user ids first so the
      // filter (and pagination) can be applied at the database level in a single query.
      const matchingUsers = await User.find({ role: 'alumni', batchYear: Number(batchYear) }).select('_id');
      filter.user = { $in: matchingUsers.map((u) => u._id) };
    }

    const [profiles, total] = await Promise.all([
      Profile.find(filter)
        .populate('user', 'name email batchYear enrollmentNumber status')
        .skip(skip)
        .limit(limit),
      Profile.countDocuments(filter),
    ]);

    res.json({ success: true, data: { alumni: profiles, pagination: buildPaginationMeta(page, limit, total) } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyProfile, getProfileByUserId, updateMyProfile, searchAlumniDirectory };
