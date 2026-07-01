const mongoose = require('mongoose');

const mentorshipRequestSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  mentor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  subject: String,
  message: String,
  status: {
    type: String,
    enum: ['pending', 'accepted', 'scheduled', 'completed', 'rejected'],
    default: 'pending',
  },
  scheduledAt: Date,
  feedback: String,
  rating: {
    type: Number,
    min: 1,
    max: 5,
  },
}, {
  timestamps: true,
});

mentorshipRequestSchema.index({ student: 1, mentor: 1, status: 1 });

module.exports = mongoose.models.MentorshipRequest || mongoose.model('MentorshipRequest', mentorshipRequestSchema);
