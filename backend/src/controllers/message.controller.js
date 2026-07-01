const Conversation = require('../models/conversation.model');
const Message = require('../models/message.model');
const { createNotification } = require('../utils/notify');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const getConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id })
      .sort({ updatedAt: -1 })
      .populate('participants', 'name email role');
    res.json({ success: true, data: { conversations } });
  } catch (error) {
    next(error);
  }
};

const createConversation = async (req, res, next) => {
  try {
    const { participantId, isGroup, name, participantIds } = req.body;
    const participants = isGroup
      ? [...new Set([req.user._id.toString(), ...(participantIds || [])])]
      : [req.user._id, participantId];

    if (!isGroup) {
      const existing = await Conversation.findOne({
        isGroup: false,
        participants: { $all: participants, $size: 2 },
      });
      if (existing) return res.json({ success: true, data: { conversation: existing } });
    }

    const conversation = await Conversation.create({
      participants,
      isGroup: !!isGroup,
      name,
    });

    res.status(201).json({ success: true, data: { conversation } });
  } catch (error) {
    next(error);
  }
};

const getMessages = async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });
    if (!conversation.participants.some((p) => p.toString() === req.user._id.toString())) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const { page, limit, skip } = getPagination(req.query, { defaultLimit: 30, maxLimit: 100 });
    const filter = { conversation: conversation._id };
    const [messages, total] = await Promise.all([
      // Newest page first (most recent messages), returned oldest-first within the page for rendering.
      Message.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('sender', 'name email role'),
      Message.countDocuments(filter),
    ]);
    res.json({
      success: true,
      data: { messages: messages.reverse(), pagination: buildPaginationMeta(page, limit, total) },
    });
  } catch (error) {
    next(error);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });
    if (!conversation.participants.some((p) => p.toString() === req.user._id.toString())) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    if (!req.body.content?.trim() && !req.body.attachments?.length) {
      return res.status(400).json({ success: false, message: 'Message content or an attachment is required' });
    }

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user._id,
      content: req.body.content,
      attachments: req.body.attachments || [],
    });

    conversation.lastMessage = req.body.content;
    await conversation.save();
    await message.populate('sender', 'name email role');

    const io = req.app.get('io');
    if (io) {
      io.to(conversation._id.toString()).emit('messageReceived', message);
      conversation.participants.forEach((participantId) => {
        if (participantId.toString() !== req.user._id.toString()) {
          io.to(participantId.toString()).emit('newMessage', message);
        }
      });
    }

    const recipients = conversation.participants.filter((p) => p.toString() !== req.user._id.toString());
    await Promise.all(recipients.map((recipient) => createNotification({
      recipient,
      actor: req.user._id,
      type: 'message',
      title: 'New message',
      body: req.body.content?.slice(0, 100) || 'Sent an attachment',
      reference: message._id,
      referenceModel: 'Message',
      io,
    })));

    res.status(201).json({ success: true, data: { message } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getConversations, createConversation, getMessages, sendMessage };
