const mongoose = require('mongoose');

const promoCodeSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  description: { type: String },

  discountType: { type: String, enum: ['flat', 'percentage'], required: true },
  discountValue: { type: Number, required: true }, // amount or %
  maxDiscountAmount: { type: Number },  // cap for percentage discounts
  minimumOrderValue: { type: Number, default: 0 },

  // Restrictions
  applicableServices: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }], // empty = all
  applicableZones: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Zone' }],       // empty = all
  firstRideOnly: { type: Boolean, default: false },
  newUsersOnly: { type: Boolean, default: false },

  // Usage limits
  totalUsageLimit: { type: Number },      // max total uses
  perUserLimit: { type: Number, default: 1 },
  usedCount: { type: Number, default: 0 },

  validFrom: { type: Date, required: true },
  validUntil: { type: Date, required: true },
  isActive: { type: Boolean, default: true },

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
}, { timestamps: true });

module.exports = mongoose.model('PromoCode', promoCodeSchema);
