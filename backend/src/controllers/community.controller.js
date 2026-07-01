const Community = require('../models/community.model');
const CommunityMember = require('../models/communityMember.model');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const getCommunities = async (req, res, next) => {
  try {
    const { q } = req.query;
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (q && typeof q === 'string') filter.$text = { $search: q };

    const [communities, total] = await Promise.all([
      Community.find(filter).sort({ memberCount: -1 }).skip(skip).limit(limit).populate('createdBy', 'name email role'),
      Community.countDocuments(filter),
    ]);
    res.json({ success: true, data: { communities, pagination: buildPaginationMeta(page, limit, total) } });
  } catch (error) {
    next(error);
  }
};

const createCommunity = async (req, res, next) => {
  try {
    const { name, description, category, tags, privacy } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Name is required' });

    const community = await Community.create({
      name,
      description,
      category,
      tags,
      privacy: privacy || 'public',
      createdBy: req.user._id,
      roles: { owner: req.user._id, moderators: [req.user._id] },
      memberCount: 1,
    });

    await CommunityMember.create({ community: community._id, user: req.user._id, role: 'owner' });
    res.status(201).json({ success: true, data: { community } });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Community name already exists' });
    }
    next(error);
  }
};

const joinCommunity = async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) return res.status(404).json({ success: false, message: 'Community not found' });

    try {
      await CommunityMember.create({ community: community._id, user: req.user._id, role: 'member' });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ success: false, message: 'Already a member' });
      }
      throw error;
    }

    await Community.findByIdAndUpdate(community._id, { $inc: { memberCount: 1 } });

    res.json({ success: true, message: 'Joined community' });
  } catch (error) {
    next(error);
  }
};

const leaveCommunity = async (req, res, next) => {
  try {
    const member = await CommunityMember.findOneAndDelete({ community: req.params.id, user: req.user._id });
    if (!member) return res.status(404).json({ success: false, message: 'Not a member' });

    await Community.findByIdAndUpdate(req.params.id, { $inc: { memberCount: -1 } });
    res.json({ success: true, message: 'Left community' });
  } catch (error) {
    next(error);
  }
};

const getCommunityMembers = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = { community: req.params.id };
    const [members, total] = await Promise.all([
      CommunityMember.find(filter).skip(skip).limit(limit).populate('user', 'name email role'),
      CommunityMember.countDocuments(filter),
    ]);
    res.json({ success: true, data: { members, pagination: buildPaginationMeta(page, limit, total) } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCommunities, createCommunity, joinCommunity, leaveCommunity, getCommunityMembers };
