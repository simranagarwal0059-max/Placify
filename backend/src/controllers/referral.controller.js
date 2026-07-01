const Referral = require('../models/referral.model');
const ReferralApplication = require('../models/referralApplication.model');
const { createNotification } = require('../utils/notify');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const REFERRAL_APPLICATION_STATUSES = ['pending', 'under_review', 'referred', 'rejected'];

const getReferrals = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = { status: 'active' };
    const [referrals, total] = await Promise.all([
      Referral.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('createdBy', 'name email role'),
      Referral.countDocuments(filter),
    ]);
    res.json({ success: true, data: { referrals, pagination: buildPaginationMeta(page, limit, total) } });
  } catch (error) {
    next(error);
  }
};

const createReferral = async (req, res, next) => {
  try {
    if (!['alumni', 'placement', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Only alumni/placement can create referrals' });
    }
    const referral = await Referral.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: { referral } });
  } catch (error) {
    next(error);
  }
};

const applyToReferral = async (req, res, next) => {
  try {
    const referral = await Referral.findById(req.params.id);
    if (!referral) return res.status(404).json({ success: false, message: 'Referral not found' });

    const application = await ReferralApplication.create({
      referral: referral._id,
      applicant: req.user._id,
      resumeUrl: req.body.resumeUrl,
    });

    await createNotification({
      recipient: referral.createdBy,
      actor: req.user._id,
      type: 'referral',
      title: 'New referral application',
      body: `${req.user.name} applied for ${referral.title}`,
      reference: application._id,
      referenceModel: 'ReferralApplication',
      io: req.app.get('io'),
    });

    res.status(201).json({ success: true, data: { application } });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Already applied' });
    }
    next(error);
  }
};

const getMyReferralApplications = async (req, res, next) => {
  try {
    const applications = await ReferralApplication.find({ applicant: req.user._id })
      .populate('referral')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: { applications } });
  } catch (error) {
    next(error);
  }
};

const updateReferralApplicationStatus = async (req, res, next) => {
  try {
    const application = await ReferralApplication.findById(req.params.id).populate('referral');
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

    if (application.referral.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    if (!REFERRAL_APPLICATION_STATUSES.includes(req.body.status)) {
      return res.status(400).json({ success: false, message: `Status must be one of: ${REFERRAL_APPLICATION_STATUSES.join(', ')}` });
    }

    application.status = req.body.status;
    await application.save();

    await createNotification({
      recipient: application.applicant,
      actor: req.user._id,
      type: 'referral',
      title: 'Referral status updated',
      body: `Your referral application is now ${application.status}`,
      reference: application._id,
      referenceModel: 'ReferralApplication',
      io: req.app.get('io'),
    });

    res.json({ success: true, data: { application } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReferrals,
  createReferral,
  applyToReferral,
  getMyReferralApplications,
  updateReferralApplicationStatus,
};
