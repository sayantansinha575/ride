// promoSettingsController.js
// Place at: C:\vegam\vegam\backend\controllers\promoSettingsController.js
// NEW FILE — Promo codes + Platform settings management

const PromoCode = require('../models/PromoCode');
const Settings  = require('../models/Settings'); // create if doesn't exist — see model below

// ════════════════════════════════════════════════════════════
// PROMO CODES
// ════════════════════════════════════════════════════════════

// POST /api/promo/validate  (customer-facing)
exports.validatePromo = async (req, res) => {
  try {
    const { code, amount, serviceType } = req.body;
    const userId = req.user._id;

    const promo = await PromoCode.findOne({ code: code.toUpperCase(), active: true });
    if (!promo) return res.status(404).json({ success: false, message: 'Invalid promo code' });

    // Check expiry
    const now = new Date();
    if (promo.validFrom && now < new Date(promo.validFrom)) {
      return res.status(400).json({ success: false, message: 'Promo code not yet active' });
    }
    if (promo.validTo && now > new Date(promo.validTo)) {
      return res.status(400).json({ success: false, message: 'Promo code expired' });
    }

    // Check service type
    if (promo.serviceType !== 'all' && promo.serviceType !== serviceType) {
      return res.status(400).json({ success: false, message: `This code is only for ${promo.serviceType}` });
    }

    // Check minimum fare
    if (amount < promo.minFare) {
      return res.status(400).json({ success: false, message: `Minimum fare ₹${promo.minFare} required` });
    }

    // Check total usage limit
    if (promo.usedCount >= promo.usageLimit) {
      return res.status(400).json({ success: false, message: 'Promo code usage limit reached' });
    }

    // Check per-user limit
    const userUsageCount = promo.usedBy?.filter(u => u.toString() === userId.toString()).length || 0;
    if (userUsageCount >= promo.perUserLimit) {
      return res.status(400).json({ success: false, message: 'You have already used this promo code' });
    }

    // Calculate discount
    let discountAmount = 0;
    if (promo.discountType === 'percentage') {
      discountAmount = Math.round(amount * (promo.discountValue / 100));
      if (promo.maxDiscount && discountAmount > promo.maxDiscount) {
        discountAmount = promo.maxDiscount;
      }
    } else {
      discountAmount = promo.discountValue;
    }
    discountAmount = Math.min(discountAmount, amount); // can't exceed fare

    res.json({
      success: true,
      promo: {
        code: promo.code,
        discountType: promo.discountType,
        discountValue: promo.discountValue,
        discountAmount,
        finalAmount: amount - discountAmount,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/promo  — Create promo code
exports.createPromo = async (req, res) => {
  try {
    const promo = await PromoCode.create(req.body);
    res.json({ success: true, data: promo });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Promo code already exists' });
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/promo — List all
exports.getPromos = async (req, res) => {
  try {
    const promos = await PromoCode.find().sort({ createdAt: -1 });
    res.json({ success: true, data: promos });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/promo/:id — Update
exports.updatePromo = async (req, res) => {
  try {
    const promo = await PromoCode.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: promo });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/admin/promo/:id
exports.deletePromo = async (req, res) => {
  try {
    await PromoCode.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Promo code deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ════════════════════════════════════════════════════════════
// PLATFORM SETTINGS
// ════════════════════════════════════════════════════════════

// GET /api/admin/settings
exports.getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({}); // creates with schema defaults
    }
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/settings
exports.updateSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create(req.body);
    } else {
      Object.assign(settings, req.body);
      await settings.save();
    }
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
