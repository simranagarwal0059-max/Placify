const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  community: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Community',
  },
  type: {
    type: String,
    enum: ['text', 'image', 'video', 'job', 'referral', 'announcement'],
    default: 'text',
  },
  content: String,
  media: [{ url: String, type: String }],
  jobDetails: {
    title: String,
    company: String,
    location: String,
    employmentType: String,
    skills: [String],
    salaryRange: String,
    applyUrl: String,
  },
  referralDetails: {
    title: String,
    company: String,
    eligibility: String,
    attachments: [String],
  },
  hashtags: [String],
  mentions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  pinned: {
    type: Boolean,
    default: false,
  },
  visibility: {
    type: String,
    enum: ['public', 'connections', 'community', 'private'],
    default: 'public',
  },
  commentsCount: {
    type: Number,
    default: 0,
  },
  likesCount: {
    type: Number,
    default: 0,
  },
  sharesCount: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ hashtags: 1 });
postSchema.index({ community: 1 });

module.exports = mongoose.models.Post || mongoose.model('Post', postSchema);
