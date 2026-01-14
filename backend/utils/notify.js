// backend/utils/notify.js
const Notification = require('../models/Notification');

exports.createNotification = async ({ type, recipientId, senderId, postId, postType }) => {
  // ✅ Prevent self-notification
  if (String(recipientId) === String(senderId)) return;

  // ✅ Validate required fields
  if (!['like', 'comment', 'subscribe'].includes(type)) {
    throw new Error('Invalid notification type');
  }

  const notification = new Notification({
    recipient: recipientId,
    sender: senderId,
    type,
    ...(postId && { postId, postType })
  });

  await notification.save();
  return notification;
};