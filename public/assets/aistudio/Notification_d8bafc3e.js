const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipientType: { type: String, enum: ['user', 'captain', 'admin'], required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, required: true },

  title: { type: String, required: true },
  body: { type: String, required: true },
  image: { type: String },

  type: {
    type: String,
    enum: [
      'ride_accepted', 'ride_started', 'ride_completed', 'ride_cancelled',
      'payment_success', 'payment_failed', 'refund_processed',
      'captain_approved', 'captain_rejected', 'captain_suspended',
      'promo_offer', 'support_reply', 'general'
    ],
  },

  data: { type: mongoose.Schema.Types.Mixed }, // extra payload e.g. { rideId: '...' }

  channel: [{ type: String, enum: ['push', 'email', 'sms'] }],

  isRead: { type: Boolean, default: false },
  readAt: { type: Date },

  sentAt: { type: Date },
  delivered: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
