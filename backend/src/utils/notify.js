const Notification = require('../models/notification.model');

const createNotification = async ({ recipient, actor, type, title, body, reference, referenceModel, io }) => {
  const notification = await Notification.create({
    recipient,
    actor,
    type,
    title,
    body,
    reference,
    referenceModel,
  });

  if (io) {
    io.to(recipient.toString()).emit('notification', notification);
  }

  return notification;
};

module.exports = { createNotification };
