const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  target: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  targetModel: {
    type: String,
    enum: ['User', 'Post', 'Comment', 'Community', 'Resource'],
    required: true,
  },
  reason: String,
  details: String,
  status: {
    type: String,
    enum: ['open', 'reviewing', 'resolved', 'dismissed'],
    default: 'open',
  },
}, {
  timestamps: true,
});

reportSchema.index({ target: 1, targetModel: 1, status: 1 });

module.exports = mongoose.models.Report || mongoose.model('Report', reportSchema);
