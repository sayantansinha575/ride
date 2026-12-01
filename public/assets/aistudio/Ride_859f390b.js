const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema({
  bookingId: { type: String, unique: true }, // VGM-20250001 format

  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  captain: { type: mongoose.Schema.Types.ObjectId, ref: 'Captain' },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  zone: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' },

  // Locations
  pickup: {
    address: { type: String, required: true },
    landmark: { type: String },
    coordinates: {
      type: { type: String, default: 'Point' },
      coordinates: [Number], // [lng, lat]
    },
  },
  dropoff: {
    address: { type: String, required: true },
    landmark: { type: String },
    coordinates: {
      type: { type: String, default: 'Point' },
      coordinates: [Number],
    },
  },
  stops: [{ // intermediate stops (optional)
    address: String,
    coordinates: { type: { type: String, default: 'Point' }, coordinates: [Number] },
  }],

  // Route
  estimatedDistance: { type: Number },  // km
  actualDistance: { type: Number },
  estimatedDuration: { type: Number },  // minutes
  actualDuration: { type: Number },
  routePolyline: { type: String },      // encoded polyline for map display

  // Pricing
  estimatedFare: { type: Number },
  finalFare: { type: Number },
  baseFare: { type: Number },
  distanceFare: { type: Number },
  waitingFare: { type: Number },
  surgeFare: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  promoCode: { type: String },
  platformCommission: { type: Number },  // amount platform keeps
  captainEarning: { type: Number },      // amount captain gets

  // Status flow
  status: {
    type: String,
    enum: [
      'searching',    // looking for captain
      'accepted',     // captain accepted
      'arrived',      // captain at pickup
      'started',      // ride in progress
      'completed',    // ride done
      'cancelled',    // cancelled by customer or captain
      'no_captain',   // no captain found
    ],
    default: 'searching',
  },

  cancelledBy: { type: String, enum: ['customer', 'captain', 'admin'] },
  cancellationReason: { type: String },
  cancelledAt: { type: Date },

  // Timestamps for each status
  acceptedAt: { type: Date },
  arrivedAt: { type: Date },
  startedAt: { type: Date },
  completedAt: { type: Date },

  // Payment
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending',
  },
  paymentMethod: { type: String, enum: ['cash', 'wallet', 'upi', 'card', 'netbanking'] },
  payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },

  // Ratings (filled after completion)
  customerRating: { type: Number, min: 1, max: 5 },
  customerFeedback: { type: String },
  captainRating: { type: Number, min: 1, max: 5 },
  captainFeedback: { type: String },

  // OTP for ride verification
  rideOtp: { type: String },

  // For scheduled/advance bookings
  isScheduled: { type: Boolean, default: false },
  scheduledFor: { type: Date },

  notes: { type: String }, // customer notes e.g. "call on arrival"
}, { timestamps: true });

rideSchema.index({ 'pickup.coordinates': '2dsphere' });
rideSchema.index({ 'dropoff.coordinates': '2dsphere' });

// Auto-generate bookingId before save
rideSchema.pre('save', async function (next) {
  if (!this.bookingId) {
    const count = await mongoose.model('Ride').countDocuments();
    this.bookingId = 'VGM-' + String(count + 1).padStart(6, '0');
  }
  next();
});

module.exports = mongoose.model('Ride', rideSchema);
