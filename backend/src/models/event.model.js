const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  category: String,
  location: String,
  eventType: {
    type: String,
    enum: ['Alumni Meet', 'Workshop', 'Webinar', 'Hackathon', 'Placement Drive'],
    default: 'Workshop',
  },
  startAt: Date,
  endAt: Date,
  registrationDeadline: Date,
  capacity: Number,
  bannerImage: String,
  status: {
    type: String,
    enum: ['draft', 'published', 'closed'],
    default: 'published',
  },
  attendeesCount: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

eventSchema.index({ organizer: 1, startAt: 1 });

eventSchema.index({ title: 'text', description: 'text', location: 'text', category: 'text' });

module.exports = mongoose.models.Event || mongoose.model('Event', eventSchema);
