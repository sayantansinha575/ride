const mongoose = require('mongoose');

const payoutSchema = new mongoose.Schema({
  captain: { type: mongoose.Schema.Types.ObjectId, ref: 'Captain', required: true },
  amount: { type: Number, required: true },
  period: {
    from: { type: Date },
    to: { type: Date },
  },
  rides: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Ride' }], // rides included

  method: { type: String, enum: ['bank_transfer', 'upi'] },
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    bankName: String,
    upiId: String,
  },

  status: {
    type: String,
    enum: ['pending', 'processing', 'paid', 'failed'],
    default: 'pending',
  },

  transactionRef: { type: String }, // bank/UPI reference number
  paidAt: { type: Date },
  processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Payout', payoutSchema);
