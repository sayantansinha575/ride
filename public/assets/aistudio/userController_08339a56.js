const User = require('../models/User');
const Notification = require('../models/Notification');

// GET /api/users/profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-__v');
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/profile
exports.updateProfile = async (req, res) => {
  try {
    const allowed = ['name', 'email', 'gender', 'dateOfBirth', 'address', 'preferredLanguage', 'fcmToken'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/photo
exports.updatePhoto = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { photo: req.file.path }, { new: true });
    res.json({ success: true, photo: user.photo });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/wallet
exports.getWallet = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('wallet');
    res.json({ success: true, balance: user.wallet });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/notifications
exports.getNotifications = async (req, res) => {
  try {
    const notifs = await Notification.find({ recipient: req.user._id, recipientType: 'user' })
      .sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: notifs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/notifications/read-all
exports.markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true, readAt: new Date() });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADMIN ───────────────────────────────────────────────────

// GET /api/admin/customers
exports.adminGetUsers = async (req, res) => {
  try {
    const { search, isBlocked, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (typeof isBlocked !== 'undefined') filter.isBlocked = isBlocked === 'true';
    if (search) filter.$or = [{ name: new RegExp(search, 'i') }, { phone: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];

    const users = await User.find(filter)
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    const total = await User.countDocuments(filter);
    res.json({ success: true, data: users, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/customers/:id
exports.adminGetUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    const Ride = require('../models/Ride');
    const rides = await Ride.find({ customer: req.params.id }).populate('service', 'name').sort({ createdAt: -1 }).limit(10);
    res.json({ success: true, data: { user, recentRides: rides } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/customers/:id/block
exports.adminBlockUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, {
      isBlocked: true, blockedReason: req.body.reason,
    }, { new: true });
    res.json({ success: true, message: 'User blocked', data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/customers/:id/unblock
exports.adminUnblockUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, {
      isBlocked: false, blockedReason: null,
    }, { new: true });
    res.json({ success: true, message: 'User unblocked', data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
