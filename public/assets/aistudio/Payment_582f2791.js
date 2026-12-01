const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  ride: { type: mongoose.Schema.Types.ObjectId, ref: 'Ride' },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },

  method: { type: String, enum: ['cash', 'wallet', 'upi', 'card', 'netbanking'] },
  gateway: { type: String, enum: ['razorpay', 'stripe', 'wallet', 'cash'] },

  // Gateway response fields
  gatewayOrderId: { type: String },
  gatewayPaymentId: { type: String },
  gatewaySignature: { type: String },

  status: {
    type: String,
    enum: ['created', 'pending', 'success', 'failed', 'refunded'],
    default: 'created',
  },

  refundAmount: { type: Number },
  refundReason: { type: String },
  refundedAt: { type: Date },
  refundGatewayId: { type: String },

  paidAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
