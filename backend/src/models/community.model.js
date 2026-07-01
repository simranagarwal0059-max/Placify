const mongoose = require('mongoose');

const communitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  description: String,
  bannerImage: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  category: String,
  tags: [String],
  privacy: {
    type: String,
    enum: ['public', 'private'],
    default: 'public',
  },
  memberCount: {
    type: Number,
    default: 0,
  },
  roles: {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    moderators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
}, {
  timestamps: true,
});

communitySchema.index({ name: 'text', description: 'text' });
communitySchema.index({ tags: 1 });
communitySchema.index({ category: 1, privacy: 1 });

module.exports = mongoose.models.Community || mongoose.model('Community', communitySchema);
