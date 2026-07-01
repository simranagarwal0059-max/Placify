const Job = require('../models/job.model');
const JobApplication = require('../models/jobApplication.model');
const { createNotification } = require('../utils/notify');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const JOB_STATUSES = ['open', 'closed', 'paused'];

const getJobs = async (req, res, next) => {
  try {
    const { q, type, status } = req.query;
    const { page, limit, skip } = getPagination(req.query);
    const filter = { status: JOB_STATUSES.includes(status) ? status : 'open' };
    if (type && typeof type === 'string') filter.type = type;
    if (q && typeof q === 'string') filter.$text = { $search: q };

    const [jobs, total] = await Promise.all([
      Job.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('postedBy', 'name email role'),
      Job.countDocuments(filter),
    ]);
    res.json({ success: true, data: { jobs, pagination: buildPaginationMeta(page, limit, total) } });
  } catch (error) {
    next(error);
  }
};

const createJob = async (req, res, next) => {
  try {
    const allowed = ['alumni', 'placement', 'faculty', 'admin'];
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not allowed to post jobs' });
    }

    const job = await Job.create({ ...req.body, postedBy: req.user._id });
    res.status(201).json({ success: true, data: { job } });
  } catch (error) {
    next(error);
  }
};

const applyToJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    const application = await JobApplication.create({
      job: job._id,
      applicant: req.user._id,
      resumeUrl: req.body.resumeUrl,
      coverLetter: req.body.coverLetter,
    });

    await createNotification({
      recipient: job.postedBy,
      actor: req.user._id,
      type: 'job',
      title: 'New job application',
      body: `${req.user.name} applied for ${job.title}`,
      reference: application._id,
      referenceModel: 'JobApplication',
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

const toggleSaveJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    const alreadySaved = job.savedBy.some((id) => id.toString() === req.user._id.toString());
    // $addToSet/$pull are atomic — safe under concurrent toggles, unlike the previous
    // read-the-array-then-save-the-whole-document pattern which could clobber other users' saves.
    const update = alreadySaved ? { $pull: { savedBy: req.user._id } } : { $addToSet: { savedBy: req.user._id } };
    await Job.updateOne({ _id: job._id }, update);

    res.json({ success: true, data: { saved: !alreadySaved } });
  } catch (error) {
    next(error);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const applications = await JobApplication.find({ applicant: req.user._id })
      .populate('job')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: { applications } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getJobs, createJob, applyToJob, toggleSaveJob, getMyApplications };
