const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  conversation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  content: String,
  attachments: [{ url: String, type: String }],
  isRead: {
    type: Boolean,
    default: false,
  },
  deliveredAt: Date,
  readAt: Date,
}, {
  timestamps: true,
});

messageSchema.index({ conversation: 1, sender: 1, createdAt: -1 });

module.exports = mongoose.models.Message || mongoose.model('Message', messageSchema);
