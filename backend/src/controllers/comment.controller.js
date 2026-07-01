const Comment = require('../models/comment.model');
const Post = require('../models/post.model');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const getCommentsByPost = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = { post: req.params.postId, parentComment: null };
    const [comments, total] = await Promise.all([
      Comment.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('author', 'name email role'),
      Comment.countDocuments(filter),
    ]);
    res.json({ success: true, data: { comments, pagination: buildPaginationMeta(page, limit, total) } });
  } catch (error) {
    next(error);
  }
};

const createComment = async (req, res, next) => {
  try {
    const { postId, content, parentComment } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Comment content is required' });
    }

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    if (parentComment) {
      const parent = await Comment.findOne({ _id: parentComment, post: postId });
      if (!parent) {
        return res.status(400).json({ success: false, message: 'Parent comment not found on this post' });
      }
    }

    const comment = await Comment.create({
      post: postId,
      author: req.user._id,
      content,
      parentComment,
    });

    await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: 1 } });

    if (parentComment) {
      await Comment.findByIdAndUpdate(parentComment, { $inc: { repliesCount: 1 } });
    }

    await comment.populate('author', 'name email role');
    res.status(201).json({ success: true, data: { comment } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCommentsByPost, createComment };
