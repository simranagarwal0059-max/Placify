const Post = require('../models/post.model');
const Like = require('../models/like.model');
const Comment = require('../models/comment.model');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const getPosts = async (req, res, next) => {
  try {
    const { community, type, author } = req.query;
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (community && typeof community === 'string') filter.community = community;
    if (type && typeof type === 'string') filter.type = type;
    if (author && typeof author === 'string') filter.author = author;

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('author', 'name email role')
        .populate('community', 'name'),
      Post.countDocuments(filter),
    ]);

    const userId = req.user?._id;
    let likedSet = new Set();
    if (userId) {
      const likes = await Like.find({ user: userId, targetType: 'Post', targetId: { $in: posts.map((p) => p._id) } });
      likedSet = new Set(likes.map((l) => l.targetId.toString()));
    }

    const data = posts.map((post) => ({
      ...post.toObject(),
      likedByMe: likedSet.has(post._id.toString()),
    }));

    res.json({ success: true, data: { posts: data, pagination: buildPaginationMeta(page, limit, total) } });
  } catch (error) {
    next(error);
  }
};

const createPost = async (req, res, next) => {
  try {
    const { content, type, community, visibility, hashtags, jobDetails, referralDetails, media } = req.body;
    if (!content && !media?.length) {
      return res.status(400).json({ success: false, message: 'Content is required' });
    }

    const post = await Post.create({
      author: req.user._id,
      content,
      type: type || 'text',
      community,
      visibility: visibility || 'public',
      hashtags: hashtags || [],
      jobDetails,
      referralDetails,
      media: media || [],
    });

    await post.populate('author', 'name email role');
    res.status(201).json({ success: true, message: 'Post created', data: { post } });
  } catch (error) {
    next(error);
  }
};

const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    await Comment.deleteMany({ post: post._id });
    await Like.deleteMany({ targetType: 'Post', targetId: post._id });
    await post.deleteOne();
    res.json({ success: true, message: 'Post deleted' });
  } catch (error) {
    next(error);
  }
};

const toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    const existing = await Like.findOneAndDelete({ user: req.user._id, targetType: 'Post', targetId: post._id });
    if (existing) {
      const updated = await Post.findByIdAndUpdate(post._id, { $inc: { likesCount: -1 } }, { new: true });
      return res.json({ success: true, data: { liked: false, likesCount: Math.max(0, updated.likesCount) } });
    }

    try {
      await Like.create({ user: req.user._id, targetType: 'Post', targetId: post._id });
    } catch (error) {
      if (error.code === 11000) {
        // Duplicate concurrent like — already liked, treat as a no-op success.
        const current = await Post.findById(post._id);
        return res.json({ success: true, data: { liked: true, likesCount: current.likesCount } });
      }
      throw error;
    }
    const updated = await Post.findByIdAndUpdate(post._id, { $inc: { likesCount: 1 } }, { new: true });
    res.json({ success: true, data: { liked: true, likesCount: updated.likesCount } });
  } catch (error) {
    next(error);
  }
};

const sharePost = async (req, res, next) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, { $inc: { sharesCount: 1 } }, { new: true });
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    res.json({ success: true, data: { sharesCount: post.sharesCount } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPosts, createPost, deletePost, toggleLike, sharePost };
