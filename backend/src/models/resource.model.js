const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  category: {
    type: String,
    enum: ['Resume', 'Interview', 'Coding', 'Career Roadmap', 'Mock Test', 'Career Guide'],
  },
  type: {
    type: String,
    enum: ['pdf', 'video', 'link', 'article', 'template'],
    default: 'pdf',
  },
  url: String,
  tags: [String],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  downloads: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

resourceSchema.index({ title: 'text', description: 'text' });
resourceSchema.index({ tags: 1, category: 1 });

module.exports = mongoose.models.Resource || mongoose.model('Resource', resourceSchema);
