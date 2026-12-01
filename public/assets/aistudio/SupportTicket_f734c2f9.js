const mongoose = require('mongoose');

const supportTicketSchema = new mongoose.Schema({
  ticketId: { type: String, unique: true }, // VGM-TKT-00001

  // Who raised it
  raisedBy: { type: String, enum: ['customer', 'captain', 'contact_form'], required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  captain: { type: mongoose.Schema.Types.ObjectId, ref: 'Captain' },

  // Contact form fields (for non-logged-in users)
  contactName: { type: String },
  contactEmail: { type: String },
  contactPhone: { type: String },

  ride: { type: mongoose.Schema.Types.ObjectId, ref: 'Ride' }, // if related to a ride

  category: {
    type: String,
    enum: [
      'ride_issue', 'payment_issue', 'captain_complaint',
      'app_issue', 'account_issue', 'refund_request',
      'general_query', 'safety_issue', 'other'
    ],
  },
  subject: { type: String, required: true },
  description: { type: String, required: true },
  attachments: [{ type: String }], // Cloudinary URLs

  status: {
    type: String,
    enum: ['open', 'in_progress', 'waiting_for_user', 'resolved', 'closed'],
    default: 'open',
  },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },

  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
  resolvedAt: { type: Date },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
  resolutionNote: { type: String },
}, { timestamps: true });

supportTicketSchema.pre('save', async function (next) {
  if (!this.ticketId) {
    const count = await mongoose.model('SupportTicket').countDocuments();
    this.ticketId = 'VGM-TKT-' + String(count + 1).padStart(5, '0');
  }
  next();
});

module.exports = mongoose.model('SupportTicket', supportTicketSchema);
