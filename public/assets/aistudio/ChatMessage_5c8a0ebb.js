const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  ticket: { type: mongoose.Schema.Types.ObjectId, ref: 'SupportTicket' },

  senderType: { type: String, enum: ['customer', 'captain', 'admin', 'bot'], required: true },
  sender: { type: mongoose.Schema.Types.ObjectId }, // ref to User, Captain, or AdminUser

  message: { type: String },
  attachments: [{ type: String }], // Cloudinary URLs

  isRead: { type: Boolean, default: false },
  readAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
