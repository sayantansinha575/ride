const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  captain: { type: mongoose.Schema.Types.ObjectId, ref: 'Captain', required: true },

  type: {
    type: String,
    enum: ['bike', 'auto', 'erickshaw', 'cycle', 'sedan', 'suv', 'mini_truck', 'tempo', 'truck'],
    required: true,
  },

  make: { type: String, required: true },   // e.g. Honda
  model: { type: String, required: true },  // e.g. Activa
  year: { type: Number },
  color: { type: String },

  registrationNumber: { type: String, required: true, unique: true },
  registrationCertificateFront: { type: String }, // Cloudinary
  registrationCertificateBack: { type: String },

  insurancePolicyNumber: { type: String },
  insuranceDocument: { type: String },
  insuranceExpiry: { type: Date },

  pollutionCertificate: { type: String },
  pollutionExpiry: { type: Date },

  isVerified: { type: Boolean, default: false },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
  verifiedAt: { type: Date },

  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Vehicle', vehicleSchema);
