const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true },         // e.g. "Bike Taxi"
  slug: { type: String, required: true, unique: true }, // e.g. "bike-taxi"
  category: {
    type: String,
    enum: ['ride', 'transport', 'labour', 'delivery'],
    required: true,
  },
  vehicleType: {
    type: String,
    enum: ['bike', 'auto', 'erickshaw', 'cycle', 'sedan', 'suv', 'mini_truck', 'tempo', 'truck', 'labour'],
  },

  description: { type: String },
  icon: { type: String },    // Cloudinary or icon name
  image: { type: String },   // Banner image Cloudinary

  pricing: {
    baseFare: { type: Number, default: 0 },       // Flat starting amount
    perKm: { type: Number, default: 0 },          // Per kilometre rate
    perMinute: { type: Number, default: 0 },      // Per minute waiting
    minimumFare: { type: Number, default: 0 },    // Minimum charge
    surgePricing: { type: Boolean, default: false },
    surgeMultiplier: { type: Number, default: 1 },
    platformCommission: { type: Number, default: 20 }, // % platform takes
  },

  // Which zones this service is available in
  availableZones: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Zone' }],
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 }, // display order on homepage
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
