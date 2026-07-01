const Connection = require('../models/connection.model');
const User = require('../models/user.model');
const Notification = require('../models/notification.model');
const EventRegistration = require('../models/eventRegistration.model');
const { createNotification } = require('../utils/notify');
const { buildDashboardSummary } = require('../utils/dashboard');

const getConnections = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const connections = await Connection.find({
      $or: [{ requester: userId }, { recipient: userId }],
      status: 'accepted',
    })
      .populate('requester', 'name email role')
      .populate('recipient', 'name email role');

    res.json({ success: true, data: { connections } });
  } catch (error) {
    next(error);
  }
};

const getPendingRequests = async (req, res, next) => {
  try {
    const requests = await Connection.find({ recipient: req.user._id, status: 'pending', type: 'connection' })
      .populate('requester', 'name email role');
    res.json({ success: true, data: { requests } });
  } catch (error) {
    next(error);
  }
};

const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [connectionsCount, unreadNotificationsCount, eventsRegisteredCount] = await Promise.all([
      Connection.countDocuments({
        $or: [{ requester: userId }, { recipient: userId }],
        status: 'accepted',
      }),
      Notification.countDocuments({ recipient: userId, read: false }),
      EventRegistration.countDocuments({ user: userId }),
    ]);

    res.json({
      success: true,
      data: {
        summary: buildDashboardSummary({
          connectionsCount,
          unreadNotificationsCount,
          eventsRegisteredCount,
        }),
      },
    });
  } catch (error) {
    next(error);
  }
};

const sendConnectionRequest = async (req, res, next) => {
  try {
    const { recipientId } = req.body;
    if (!recipientId) return res.status(400).json({ success: false, message: 'Recipient required' });
    if (recipientId === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot connect with yourself' });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) return res.status(404).json({ success: false, message: 'User not found' });

    const existing = await Connection.findOne({
      $or: [
        { requester: req.user._id, recipient: recipientId },
        { requester: recipientId, recipient: req.user._id },
      ],
    });

    if (existing) {
      return res.status(409).json({ success: false, message: 'Connection already exists', data: { connection: existing } });
    }

    const connection = await Connection.create({
      requester: req.user._id,
      recipient: recipientId,
      type: 'connection',
      status: 'pending',
    });

    await createNotification({
      recipient: recipientId,
      actor: req.user._id,
      type: 'connection',
      title: 'New connection request',
      body: `${req.user.name} sent you a connection request`,
      reference: connection._id,
      referenceModel: 'Connection',
      io: req.app.get('io'),
    });

    res.status(201).json({ success: true, data: { connection } });
  } catch (error) {
    next(error);
  }
};

const respondToRequest = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const connection = await Connection.findById(req.params.id);
    if (!connection) return res.status(404).json({ success: false, message: 'Request not found' });
    if (connection.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    connection.status = status;
    await connection.save();

    if (status === 'accepted') {
      await createNotification({
        recipient: connection.requester,
        actor: req.user._id,
        type: 'connection',
        title: 'Connection accepted',
        body: `${req.user.name} accepted your connection request`,
        reference: connection._id,
        referenceModel: 'Connection',
        io: req.app.get('io'),
      });
    }

    res.json({ success: true, data: { connection } });
  } catch (error) {
    next(error);
  }
};

const followUser = async (req, res, next) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ success: false, message: 'userId is required' });
    if (userId === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot follow yourself' });
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' });

    const connection = await Connection.findOneAndUpdate(
      { requester: req.user._id, recipient: userId, type: 'follow' },
      { requester: req.user._id, recipient: userId, type: 'follow', status: 'accepted' },
      { upsert: true, new: true },
    );
    res.json({ success: true, data: { connection } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getConnections,
  getPendingRequests,
  getDashboardSummary,
  sendConnectionRequest,
  respondToRequest,
  followUser,
};
