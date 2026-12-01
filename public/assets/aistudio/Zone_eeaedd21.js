const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema({
  name: { type: String, required: true },       // e.g. "Hyderabad"
  state: { type: String, required: true },
  country: { type: String, default: 'India' },
  isActive: { type: Boolean, default: true },

  // Geographic boundary (GeoJSON Polygon — optional for advanced zone filtering)
  boundary: {
    type: { type: String, default: 'Polygon' },
    coordinates: { type: [[[Number]]] },
  },

  // Services active in this zone
  activeServices: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],

  // Zone-specific pricing overrides (optional)
  pricingOverride: {
    surgeActive: { type: Boolean, default: false },
    surgeMultiplier: { type: Number, default: 1 },
  },

  supportPhone: { type: String },
  supportEmail: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Zone', zoneSchema);
