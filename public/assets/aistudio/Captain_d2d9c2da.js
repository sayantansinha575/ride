const mongoose = require('mongoose');

const captainSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, unique: true },
  email: { type: String, trim: true, lowercase: true },
  photo: { type: String }, // Cloudinary URL

  gender: { type: String, enum: ['male', 'female', 'other'] },
  dateOfBirth: { type: Date },

  address: {
    line1: String,
    city: String,
    state: String,
    country: { type: String, default: 'India' },
    pincode: String,
  },

  // Documents
  documents: {
    aadhaarFront: { type: String },   // Cloudinary URL
    aadhaarBack: { type: String },
    aadhaarNumber: { type: String },
    drivingLicenseFront: { type: String },
    drivingLicenseBack: { type: String },
    drivingLicenseNumber: { type: String },
    drivingLicenseExpiry: { type: Date },
    panCard: { type: String },
    panNumber: { type: String },
    bankPassbook: { type: String },
  },

  // Approval
  status: {
    type: String,
    enum: ['pending', 'under_review', 'approved', 'rejected', 'suspended'],
    default: 'pending',
  },
  rejectionReason: { type: String },
  suspensionReason: { type: String },
  approvedAt: { type: Date },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },

  // Service type
  serviceType: {
    type: String,
    enum: ['bike', 'auto', 'erickshaw', 'cycle', 'cab', 'mini_truck', 'tempo', 'labour'],
    required: true,
  },

  // Availability
  isOnline: { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: false },
  currentLocation: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
  },
  city: { type: String },
  zone: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' },

  // Earnings
  walletBalance: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  totalRides: { type: Number, default: 0 },

  // Bank details for payout
  bankDetails: {
    accountHolderName: String,
    accountNumber: String,
    ifscCode: String,
    bankName: String,
    upiId: String,
  },

  // Ratings
  averageRating: { type: Number, default: 0 },
  totalRatings: { type: Number, default: 0 },

  fcmToken: { type: String },
  isBlocked: { type: Boolean, default: false },
}, { timestamps: true });

captainSchema.index({ currentLocation: '2dsphere' });

module.exports = mongoose.model('Captain', captainSchema);
