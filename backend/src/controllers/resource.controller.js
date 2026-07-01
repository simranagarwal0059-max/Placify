const Resource = require('../models/resource.model');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const getResources = async (req, res, next) => {
  try {
    const { category, q } = req.query;
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (category && typeof category === 'string') filter.category = category;
    if (q && typeof q === 'string') filter.$text = { $search: q };

    const [resources, total] = await Promise.all([
      Resource.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('createdBy', 'name email role'),
      Resource.countDocuments(filter),
    ]);
    res.json({ success: true, data: { resources, pagination: buildPaginationMeta(page, limit, total) } });
  } catch (error) {
    next(error);
  }
};

const createResource = async (req, res, next) => {
  try {
    const allowed = ['faculty', 'placement', 'admin'];
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not allowed' });
    }
    if (!req.body.title) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }
    const resource = await Resource.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: { resource } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getResources, createResource };
