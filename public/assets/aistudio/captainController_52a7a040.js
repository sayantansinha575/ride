const Captain  = require('../models/Captain');
const Vehicle  = require('../models/Vehicle');
const Ride     = require('../models/Ride');
const Payout   = require('../models/Payout');
const User     = require('../models/User');
const Razorpay = require('razorpay');
const crypto   = require('crypto');
const { sendCaptainApproval, sendCaptainRejection } = require('../utils/email');

const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// GET /api/captains/profile
exports.getProfile = async (req, res) => {
  try {
    const captain = await Captain.findById(req.captain._id).populate('zone');
    res.json({ success: true, data: captain });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/captains/profile
exports.updateProfile = async (req, res) => {
  try {
    const allowed = ['name', 'email', 'address', 'bankDetails', 'fcmToken'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const captain = await Captain.findByIdAndUpdate(req.captain._id, updates, { new: true });
    res.json({ success: true, data: captain });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/captains/photo  (after Cloudinary upload middleware)
exports.updatePhoto = async (req, res) => {
  try {
    const captain = await Captain.findByIdAndUpdate(req.captain._id, { photo: req.file.path }, { new: true });
    res.json({ success: true, photo: captain.photo });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/captains/documents  (upload aadhaar, DL, PAN etc)
exports.uploadDocuments = async (req, res) => {
  try {
    const docFields = ['aadhaarFront','aadhaarBack','aadhaarNumber','drivingLicenseFront','drivingLicenseBack','drivingLicenseNumber','drivingLicenseExpiry','panCard','panNumber','bankPassbook'];
    const updates = {};
    docFields.forEach(f => { if (req.body[f]) updates[`documents.${f}`] = req.body[f]; });
    // File uploads from Cloudinary middleware
    if (req.files) {
      Object.keys(req.files).forEach(key => {
        updates[`documents.${key}`] = req.files[key][0].path;
      });
    }
    updates.status = 'under_review';
    const captain = await Captain.findByIdAndUpdate(req.captain._id, updates, { new: true });
    res.json({ success: true, message: 'Documents submitted for review', data: captain });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/captains/vehicle  (register vehicle)
exports.addVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.create({ captain: req.captain._id, ...req.body });
    res.status(201).json({ success: true, data: vehicle });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/captains/location  (update live location — called every ~5 sec from app)
exports.updateLocation = async (req, res) => {
  try {
    const { lat, lng } = req.body;
    await Captain.findByIdAndUpdate(req.captain._id, {
      currentLocation: { type: 'Point', coordinates: [lng, lat] },
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/captains/toggle-online
exports.toggleOnline = async (req, res) => {
  try {
    const captain = await Captain.findById(req.captain._id);
    if (captain.status !== 'approved') {
      return res.status(403).json({ success: false, message: 'Account not approved yet' });
    }
    captain.isOnline = !captain.isOnline;
    captain.isAvailable = captain.isOnline;
    await captain.save();
    res.json({ success: true, isOnline: captain.isOnline });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/captains/earnings
exports.getEarnings = async (req, res) => {
  try {
    const { from, to } = req.query;
    const filter = { captain: req.captain._id, status: 'completed' };
    if (from && to) filter.completedAt = { $gte: new Date(from), $lte: new Date(to) };

    const rides = await Ride.find(filter).select('bookingId completedAt captainEarning finalFare');
    const total = rides.reduce((sum, r) => sum + (r.captainEarning || 0), 0);
    res.json({ success: true, total, rides });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADMIN: Captain Management ───────────────────────────────

// GET /api/admin/captains  (all captains with filters)
exports.adminGetCaptains = async (req, res) => {
  try {
    const { status, serviceType, city, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (serviceType) filter.serviceType = serviceType;
    if (city) filter.city = new RegExp(city, 'i');

    const captains = await Captain.find(filter)
      .skip((page - 1) * limit).limit(parseInt(limit))
      .sort({ createdAt: -1 });
    const total = await Captain.countDocuments(filter);
    res.json({ success: true, data: captains, total, page: parseInt(page) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/captains/:id
exports.adminGetCaptainById = async (req, res) => {
  try {
    const captain = await Captain.findById(req.params.id).populate('zone');
    const vehicles = await Vehicle.find({ captain: req.params.id });
    res.json({ success: true, data: { captain, vehicles } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/captains/:id/approve
exports.adminApproveCaptain = async (req, res) => {
  try {
    const captain = await Captain.findByIdAndUpdate(req.params.id, {
      status: 'approved', approvedAt: new Date(), approvedBy: req.admin._id,
    }, { new: true });
    if (captain.email) await sendCaptainApproval(captain.email, captain.name);
    res.json({ success: true, message: 'Captain approved', data: captain });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/captains/:id/reject
exports.adminRejectCaptain = async (req, res) => {
  try {
    const { reason } = req.body;
    const captain = await Captain.findByIdAndUpdate(req.params.id, {
      status: 'rejected', rejectionReason: reason,
    }, { new: true });
    if (captain.email) await sendCaptainRejection(captain.email, captain.name, reason);
    res.json({ success: true, message: 'Captain rejected', data: captain });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/captains/:id/suspend
exports.adminSuspendCaptain = async (req, res) => {
  try {
    const { reason } = req.body;
    const captain = await Captain.findByIdAndUpdate(req.params.id, {
      status: 'suspended', suspensionReason: reason, isOnline: false, isAvailable: false,
    }, { new: true });
    res.json({ success: true, message: 'Captain suspended', data: captain });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── PHASE 5 PATCH ──────────────────────────────────────────

exports.sendCaptainOtp = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'Phone required' });
    const otp = '123456';
    await Captain.findOneAndUpdate(
      { phone },
      { phone, otp, otpExpiry: new Date(Date.now() + 10 * 60 * 1000) },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.json({ success: true, message: 'OTP sent', otp });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.saveRegistrationDetails = async (req, res) => {
  try {
    const { name, email, dob, address, vehicleType, vehicleNumber, vehicleModel, vehicleYear, serviceTypes } = req.body;
    const captain = await Captain.findByIdAndUpdate(
      req.captain._id,
      { name, email, dob, address, vehicle: { type: vehicleType, number: vehicleNumber, model: vehicleModel, year: vehicleYear }, serviceTypes: Array.isArray(serviceTypes) ? serviceTypes : [serviceTypes], registrationStep: 2 },
      { new: true }
    );
    res.json({ success: true, data: captain });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.saveRegistrationDocuments = async (req, res) => {
  try {
    const files = req.files || {};
    const docs = {};
    ['profilePhoto','aadharFront','aadharBack','drivingLicense','drivingLicenseBack','vehicleRC','vehicleInsurance','panCard','bankPassbook','voterId','voterIdBack'].forEach(f => {
      if (files[f] && files[f][0]) docs[f] = files[f][0].path;
    });
    const missing = ['aadharFront','aadharBack','drivingLicense','vehicleRC'].filter(f => !docs[f]);
    if (missing.length > 0) return res.status(400).json({ success: false, message: `Missing: ${missing.join(', ')}` });
    const captain = await Captain.findByIdAndUpdate(req.captain._id, { documents: docs, registrationStep: 3, status: 'pending_approval' }, { new: true });
    res.json({ success: true, message: 'Documents uploaded. Admin review pending.', data: captain });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.saveBankDetails = async (req, res) => {
  try {
    const { accountHolder, accountNumber, ifsc, bankName, upiId } = req.body;

    let razorpayContactId = null;
    let razorpayFundAccountId = null;

    try {
      const contact = await razorpay.contacts.create({
        name: accountHolder,
        type: 'employee',
        reference_id: req.captain._id.toString(),
      });
      razorpayContactId = contact.id;

      const fundAccount = await razorpay.fundAccounts.create({
        contact_id: contact.id,
        account_type: 'bank_account',
        bank_account: {
          name: accountHolder,
          ifsc,
          account_number: accountNumber,
        },
      });
      razorpayFundAccountId = fundAccount.id;
    } catch (rzpErr) {
      console.log('Razorpay payout setup skipped (placeholder keys):', rzpErr.message);
    }

    const captain = await Captain.findByIdAndUpdate(
      req.captain._id,
      { bankAccount: { holder: accountHolder, number: accountNumber, ifsc, bankName, upiId, razorpayContactId, razorpayFundAccountId, verified: false }, registrationStep: 4 },
      { new: true }
    );
    res.json({ success: true, data: captain });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getEarningsSummary = async (req, res) => {
  try {
    const { period = 'today' } = req.query;
    const now = new Date();
    const from = period === 'week' ? new Date(now.setDate(now.getDate() - 7)) : new Date(new Date().setHours(0,0,0,0));
    const rides = await Ride.find({ captain: req.captain._id, status: 'completed', completedAt: { $gte: from } });
    const totalEarned = rides.reduce((s, r) => s + (r.captainEarning || 0), 0);
    const unpaid = await Ride.find({ captain: req.captain._id, status: 'completed', payoutStatus: { $ne: 'paid' } });
    const pendingPayout = unpaid.reduce((s, r) => s + (r.captainEarning || 0), 0);
    res.json({ success: true, totalEarned: Math.round(totalEarned), totalRides: rides.length, avgPerRide: rides.length > 0 ? Math.round(totalEarned / rides.length) : 0, pendingPayout: Math.round(pendingPayout) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getEarningsRides = async (req, res) => {
  try {
    const { period = 'today' } = req.query;
    const now = new Date();
    const from = period === 'week' ? new Date(now.setDate(now.getDate() - 7)) : new Date(new Date().setHours(0,0,0,0));
    const rides = await Ride.find({ captain: req.captain._id, status: 'completed', completedAt: { $gte: from } }).sort({ completedAt: -1 });
    res.json({ success: true, rides });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCaptainPayouts = async (req, res) => {
  try {
    const payouts = await Payout.find({ captain: req.captain._id }).sort({ createdAt: -1 }).limit(30);
    res.json({ success: true, payouts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.requestWithdraw = async (req, res) => {
  try {
    const captain = await Captain.findById(req.captain._id);
    if (!captain.bankAccount?.number) return res.status(400).json({ success: false, message: 'Bank account add cheyyandi first' });
    const unpaidRides = await Ride.find({ captain: captain._id, status: 'completed', payoutStatus: { $nin: ['requested','paid'] } });
    const amount = unpaidRides.reduce((s, r) => s + (r.captainEarning || 0), 0);
    if (amount < 50) return res.status(400).json({ success: false, message: `Minimum ₹50 required. Current: ₹${Math.round(amount)}` });
    const rideIds = unpaidRides.map(r => r._id);
    const payoutRecord = await Payout.create({ captain: captain._id, amount: Math.round(amount), rides: rideIds, ridesCount: rideIds.length, status: 'pending', method: amount < 500 ? 'razorpay' : 'manual_neft', requestedAt: new Date() });
    await Ride.updateMany({ _id: { $in: rideIds } }, { payoutStatus: 'requested', payout: payoutRecord._id });
    res.json({ success: true, message: `₹${Math.round(amount)} withdrawal requested.`, payout: payoutRecord });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.adminGetPayouts = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const payouts = await Payout.find(filter).populate('captain', 'name phone bankAccount').sort({ createdAt: -1 }).skip((page-1)*limit).limit(parseInt(limit));
    const total = await Payout.countDocuments(filter);
    const agg = await Payout.aggregate([{ $match: { status: 'pending' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]);
    res.json({ success: true, data: payouts, total, pendingTotal: agg[0]?.total || 0 });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.adminMarkPayoutPaid = async (req, res) => {
  try {
    const { transactionRef, notes } = req.body;
    const payout = await Payout.findByIdAndUpdate(req.params.id, { status: 'paid', transactionRef, notes, paidAt: new Date() }, { new: true }).populate('captain', 'name phone');
    await Ride.updateMany({ payout: payout._id }, { payoutStatus: 'paid' });
    res.json({ success: true, message: `Paid to ${payout.captain?.name}`, data: payout });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.runDailyPayout = async (req, res) => {
  try {
    const captains = await Captain.find({ status: 'approved', 'bankAccount.number': { $exists: true } });
    const results = [];
    for (const captain of captains) {
      const unpaidRides = await Ride.find({ captain: captain._id, status: 'completed', payoutStatus: { $nin: ['requested','paid'] } });
      if (unpaidRides.length === 0) continue;
      const amount = unpaidRides.reduce((s, r) => s + (r.captainEarning || 0), 0);
      if (amount < 1) continue;
      const rideIds = unpaidRides.map(r => r._id);
      const p = await Payout.create({ captain: captain._id, amount: Math.round(amount), rides: rideIds, ridesCount: rideIds.length, status: 'pending', method: 'auto_daily', requestedAt: new Date() });
      await Ride.updateMany({ _id: { $in: rideIds } }, { payoutStatus: 'requested', payout: p._id });
      results.push({ captain: captain.name, amount: Math.round(amount) });
    }
    res.json({ success: true, message: `${results.length} captains processed.`, results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.recordCashPayment = async (req, res) => {
  try {
    const { rideId } = req.body;
    const Payment = require('../models/Payment');
    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });
    const payment = await Payment.create({ ride: rideId, customer: req.user._id, amount: ride.finalFare || 0, method: 'cash', gateway: 'cash', status: 'success', paidAt: new Date() });
    await Ride.findByIdAndUpdate(rideId, { paymentStatus: 'paid', payment: payment._id, captainEarning: Math.round((ride.finalFare || 0) * 0.85) });
    res.json({ success: true, data: payment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
