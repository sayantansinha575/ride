 
const User = require('../models/User');
const Captain = require('../models/Captain');
const AdminUser = require('../models/AdminUser');
const { generateToken } = require('../utils/token');

exports.verifyUserOtp = async (req, res) => {
  try {
    const { name, phone } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'Phone required' });
    let user = await User.findOne({ phone });
    if (!user) {
      const referralCode = 'VGM' + Math.random().toString(36).substring(2, 8).toUpperCase();
      user = await User.create({ phone, name: name || 'Vegam User', referralCode });
    }
    const token = generateToken(user._id, 'user');
    res.json({ success: true, token, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.verifyCaptainOtp = async (req, res) => {
  try {
    const { name, serviceType, phone } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'Phone required' });
    let captain = await Captain.findOne({ phone });
    if (!captain) {
      captain = await Captain.create({ phone, name: name || 'Captain', serviceType: serviceType || 'bike' });
    }
    const token = generateToken(captain._id, 'captain');
    res.json({ success: true, token, captain });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await AdminUser.findOne({ email, isActive: true });
    if (!admin) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    admin.lastLogin = new Date();
    await admin.save();
    const token = generateToken(admin._id, admin.role);
    const adminData = admin.toObject();
    delete adminData.password;
    res.json({ success: true, token, admin: adminData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMe = async (req, res) => {
  res.json({ success: true, data: req.user || req.captain || req.admin });
};