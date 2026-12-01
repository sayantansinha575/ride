// Settings.js
// Place at: C:\vegam\vegam\backend\models\Settings.js
// Platform configuration — single document collection

const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  platformFeePercent:     { type: Number, default: 15 },
  minWithdrawAmount:      { type: Number, default: 50 },
  instantPayoutThreshold: { type: Number, default: 500 },
  defaultCurrency:        { type: String, default: 'INR' },
  enabledCurrencies:      { type: [String], default: ['INR', 'USD', 'AED'] },
  autoPayoutEnabled:      { type: Boolean, default: true },
  autoPayoutTime:         { type: String, default: '23:00' },
  supportPhone:           { type: String, default: '+91-9999999999' },
  supportEmail:           { type: String, default: 'support@vegam.app' },
  supportWhatsapp:        { type: String, default: '+91-9999999999' },
  appName:                { type: String, default: 'Vegam' },
  maintenanceMode:        { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
