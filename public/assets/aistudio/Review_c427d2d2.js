const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  ride: { type: mongoose.Schema.Types.ObjectId, ref: 'Ride', required: true },

  // Customer rates captain
  customerReview: {
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewee: { type: mongoose.Schema.Types.ObjectId, ref: 'Captain' },
    rating: { type: Number, min: 1, max: 5 },
    feedback: { type: String },
    tags: [{ type: String }], // e.g. ["safe driving", "on time", "polite"]
  },

  // Captain rates customer
  captainReview: {
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'Captain' },
    reviewee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, min: 1, max: 5 },
    feedback: { type: String },
  },
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);
