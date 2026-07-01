const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  company: String,
  description: String,
  location: String,
  type: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance'],
    default: 'Full-time',
  },
  skills: [String],
  salaryRange: String,
  applyUrl: String,
  remote: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ['open', 'closed', 'paused'],
    default: 'open',
  },
  views: {
    type: Number,
    default: 0,
  },
  savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, {
  timestamps: true,
});

jobSchema.index({ postedBy: 1, status: 1 });
jobSchema.index({ title: 'text', company: 'text', location: 'text', skills: 'text' });

module.exports = mongoose.models.Job || mongoose.model('Job', jobSchema);
