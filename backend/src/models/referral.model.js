const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema({
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  company: String,
  eligibility: String,
  jdUrl: String,
  skills: [String],
  location: String,
  status: {
    type: String,
    enum: ['active', 'closed'],
    default: 'active',
  },
}, {
  timestamps: true,
});

referralSchema.index({ createdBy: 1, status: 1 });
referralSchema.index({ title: 'text', company: 'text', eligibility: 'text', skills: 'text' });

module.exports = mongoose.models.Referral || mongoose.model('Referral', referralSchema);
