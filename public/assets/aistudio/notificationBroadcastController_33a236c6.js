// notificationBroadcastController.js
// Place at: C:\vegam\vegam\backend\controllers\notificationBroadcastController.js
// Admin broadcasts push notifications to users/captains

const User       = require('../models/User');
const Captain     = require('../models/Captain');
const Notification = require('../models/Notification');

// In-memory log for broadcast history (or use a BroadcastLog model)
let broadcastHistory = [];

// POST /api/admin/notifications/broadcast
exports.broadcastNotification = async (req, res) => {
  try {
    const { target, title, message, link } = req.body;
    const io = req.app.get('io'); // Socket.io instance attached to app

    let recipientIds = [];

    if (target === 'all_customers' || target === 'everyone') {
      const users = await User.find().select('_id');
      recipientIds.push(...users.map(u => u._id.toString()));
    }
    if (target === 'all_captains' || target === 'everyone') {
      const captains = await Captain.find({ status: 'approved' }).select('_id');
      recipientIds.push(...captains.map(c => c._id.toString()));
    }

    // Create notification records in DB
    const notifications = recipientIds.map(userId => ({
      user: userId,
      type: 'broadcast',
      title,
      message,
      link: link || null,
      read: false,
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    // Emit via Socket.io to connected users
    if (io) {
      recipientIds.forEach(userId => {
        io.to(`user_${userId}`).emit('notification', {
          type: 'broadcast',
          message: `${title}: ${message}`,
          link,
          createdAt: new Date(),
        });
      });
    }

    // Log broadcast
    broadcastHistory.unshift({
      _id: Date.now().toString(),
      target, title, message, link,
      recipientCount: recipientIds.length,
      createdAt: new Date(),
    });
    broadcastHistory = broadcastHistory.slice(0, 50); // keep last 50

    res.json({ success: true, message: 'Broadcast sent', recipientCount: recipientIds.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/notifications/history
exports.getBroadcastHistory = async (req, res) => {
  try {
    res.json({ success: true, data: broadcastHistory });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
