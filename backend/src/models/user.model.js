const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: 100,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 8,
    select: false,
  },
  role: {
    type: String,
    enum: ['student', 'alumni', 'faculty', 'placement', 'admin'],
    default: 'student',
  },
  profile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
  },
  isEmailVerified: {
    type: Boolean,
    default: false,
  },
  verificationToken: { type: String, select: false },
  resetPasswordToken: { type: String, select: false },
  resetPasswordExpires: { type: Date, select: false },
  refreshTokenHash: { type: String, select: false },
  enrollmentNumber: String,
  batchYear: Number,
  universityEmail: String,
  status: {
    type: String,
    enum: ['pending', 'active', 'suspended', 'verified'],
    default: 'pending',
  },
  lastLogin: Date,
}, {
  timestamps: true,
});

userSchema.index({ role: 1 });

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
