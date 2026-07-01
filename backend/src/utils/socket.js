const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const Conversation = require('../models/conversation.model');

const initSocketServer = (io) => {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Authentication error'));
    }

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.id).select('_id name role');
      if (!user) {
        return next(new Error('User not found'));
      }
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(socket.user._id.toString());

    // Only allow joining a conversation room if the socket's authenticated user is
    // actually a participant — otherwise any logged-in socket could eavesdrop on any
    // conversation's messageReceived/typing broadcasts by guessing/enumerating IDs.
    socket.on('joinRoom', async (roomId) => {
      try {
        const conversation = await Conversation.findOne({ _id: roomId, participants: socket.user._id });
        if (conversation) {
          socket.join(roomId);
        }
      } catch (err) {
        // Invalid room id — ignore silently, nothing to join.
      }
    });

    socket.on('leaveRoom', (roomId) => {
      socket.leave(roomId);
    });

    socket.on('typing', ({ conversationId, isTyping }) => {
      if (socket.rooms.has(conversationId)) {
        socket.to(conversationId).emit('typing', { user: socket.user, isTyping });
      }
    });

    // Message persistence, participant validation, and notification creation all happen
    // server-side via the authenticated REST endpoint (message.controller.js sendMessage),
    // which then emits to the room itself. Trusting a client-supplied 'sendMessage'/
    // 'notification' socket event here would let any authenticated socket forge messages
    // or notifications to arbitrary conversations/users, so those passthrough handlers
    // have been removed.

    socket.on('disconnect', () => {
      socket.leave(socket.user._id.toString());
    });
  });
};

module.exports = { initSocketServer };
