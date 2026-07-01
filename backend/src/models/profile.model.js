const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  role: {
    type: String,
    enum: ['student', 'alumni', 'faculty', 'placement', 'admin'],
    required: true,
  },
  photo: String,
  coverImage: String,
  department: String,
  course: String,
  year: String,
  skills: [String],
  projects: [{ title: String, description: String, link: String, year: Number }],
  achievements: [String],
  socialLinks: {
    linkedin: String,
    github: String,
    twitter: String,
    website: String,
  },
  company: String,
  designation: String,
  experienceYears: Number,
  location: String,
  mentorshipAvailable: {
    type: Boolean,
    default: false,
  },
  researchAreas: [String],
  publications: [String],
  privacy: {
    profileVisibility: {
      type: String,
      enum: ['public', 'connections', 'private'],
      default: 'public',
    },
    activityStatus: {
      type: Boolean,
      default: true,
    },
  },
}, {
  timestamps: true,
});

profileSchema.index({ user: 1 });
profileSchema.index({ role: 1 });

module.exports = mongoose.models.Profile || mongoose.model('Profile', profileSchema);
