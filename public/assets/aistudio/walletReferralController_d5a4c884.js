// walletReferralController.js
// Place at: C:\vegam\vegam\backend\controllers\walletReferralController.js
// Wallet transactions + Referral system + Employee management

const User     = require('../models/User');
const AdminUser= require('../models/AdminUser');
const Payment  = require('../models/Payment');
const jwt      = require('jsonwebtoken');
const bcrypt   = require('bcryptjs');

// ════════════════════════════════════════════════════════════
// WALLET
// ════════════════════════════════════════════════════════════

// GET /api/users/wallet/transactions
exports.getWalletTransactions = async (req, res) => {
  try {
    const payments = await Payment.find({
      customer: req.user._id,
      $or: [{ gateway: 'wallet' }, { type: 'wallet_credit' }, { type: 'refund' }, { type: 'tip' }]
    }).sort({ createdAt: -1 }).limit(50).populate('ride', 'bookingId');

    const transactions = payments.map(p => ({
      _id: p._id,
      type: p.type || (p.gateway === 'wallet' && p.amount > 0 ? 'debit' : 'credit'),
      amount: p.amount,
      description: p.description || getDescription(p),
      rideId: p.ride?.bookingId,
      createdAt: p.createdAt,
    }));

    res.json({ success: true, transactions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getDescription = (p) => {
  if (p.type === 'tip')           return 'Tip to captain';
  if (p.type === 'refund')        return 'Refund received';
  if (p.method === 'wallet')      return 'Ride payment';
  if (p.gateway === 'razorpay')   return 'Added via Razorpay';
  return 'Wallet transaction';
};

// ════════════════════════════════════════════════════════════
// REFERRAL
// ════════════════════════════════════════════════════════════

// GET /api/users/referral
exports.getReferral = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    // Generate referral code if not exists
    if (!user.referralCode) {
      user.referralCode = 'VGM' + user.phone.slice(-4) + Math.random().toString(36).slice(-2).toUpperCase();
      await user.save();
    }

    // Find users referred by this user
    const referredUsers = await User.find({ referredBy: user.referralCode })
      .select('name firstRideCompleted createdAt');

    const totalEarned = referredUsers.filter(u => u.firstRideCompleted).length * 50; // ₹50 per referral

    res.json({
      success: true,
      referral: {
        code: user.referralCode,
        totalReferred: referredUsers.length,
        totalEarned,
        pendingEarnings: (referredUsers.filter(u => !u.firstRideCompleted).length) * 50,
        referrals: referredUsers.map(u => ({ name: u.name, firstRideCompleted: u.firstRideCompleted })),
        earnPerReferral: 50,
        friendGets: 30,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/apply-referral  (called during registration)
exports.applyReferral = async (req, res) => {
  try {
    const { referralCode } = req.body;
    const userId = req.user._id;

    const referrer = await User.findOne({ referralCode: referralCode.toUpperCase() });
    if (!referrer) return res.status(404).json({ success: false, message: 'Invalid referral code' });
    if (referrer._id.toString() === userId.toString()) {
      return res.status(400).json({ success: false, message: 'Self-referral not allowed' });
    }

    const user = await User.findById(userId);
    if (user.referredBy) return res.status(400).json({ success: false, message: 'Referral already applied' });

    user.referredBy = referralCode;
    await user.save();

    // Give new user ₹30 wallet credit
    await User.findByIdAndUpdate(userId, { $inc: { wallet: 30 } });

    res.json({ success: true, message: 'Referral applied! ₹30 wallet credit added.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Called when first ride completes — reward referrer ₹50
exports.processReferralReward = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user.referredBy || user.firstRideCompleted) return;

    user.firstRideCompleted = true;
    await user.save();

    // Give referrer ₹50
    const referrer = await User.findOneAndUpdate(
      { referralCode: user.referredBy },
      { $inc: { wallet: 50 } },
      { new: true }
    );

    if (referrer) {
      console.log(`[Referral] ₹50 credited to ${referrer.name} for referring ${user.name}`);
    }
  } catch (err) {
    console.error('[Referral] Error:', err.message);
  }
};

// ════════════════════════════════════════════════════════════
// EMPLOYEE MANAGEMENT
// ════════════════════════════════════════════════════════════

// GET /api/admin/employees
exports.getEmployees = async (req, res) => {
  try {
    const employees = await AdminUser.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, data: employees });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/employees
exports.createEmployee = async (req, res) => {
  try {
    const { name, email, password, role, permissions } = req.body;

    const existing = await AdminUser.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const employee = await AdminUser.create({
      name, email, password: hashed, role,
      permissions: permissions || ['dashboard'],
      active: true,
    });

    const { password: _, ...data } = employee.toObject();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/employees/:id
exports.updateEmployee = async (req, res) => {
  try {
    const { name, email, role, permissions, active } = req.body;
    const update = { name, email, role, permissions, active };

    const employee = await AdminUser.findByIdAndUpdate(req.params.id, update, { new: true }).select('-password');
    res.json({ success: true, data: employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/employees/:id/reset-password
exports.resetEmployeePassword = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) return res.status(400).json({ success: false, message: 'Minimum 6 characters' });
    const hashed = await bcrypt.hash(password, 10);
    await AdminUser.findByIdAndUpdate(req.params.id, { password: hashed });
    res.json({ success: true, message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
