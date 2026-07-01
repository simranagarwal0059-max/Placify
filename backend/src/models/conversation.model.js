const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  isGroup: {
    type: Boolean,
    default: false,
  },
  name: String,
  avatar: String,
  lastMessage: String,
  unreadCount: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

conversationSchema.index({ participants: 1 });

module.exports = mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema);
