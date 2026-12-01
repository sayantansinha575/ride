const Razorpay = require('razorpay');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const crypto = require('crypto');
const Payment = require('../models/Payment');
const Ride = require('../models/Ride');
const User = require('../models/User');
const { sendPaymentSuccess, sendRefundNotification } = require('../utils/email');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// POST /api/payments/razorpay/create-order
exports.createRazorpayOrder = async (req, res) => {
  try {
    const { rideId } = req.body;
    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });

    const order = await razorpay.orders.create({
      amount: Math.round(ride.finalFare * 100), // paise
      currency: 'INR',
      receipt: ride.bookingId,
    });

    const payment = await Payment.create({
      ride: rideId, customer: req.user._id,
      amount: ride.finalFare, currency: 'INR',
      method: 'upi', gateway: 'razorpay',
      gatewayOrderId: order.id, status: 'created',
    });

    res.json({ success: true, orderId: order.id, amount: order.amount, currency: order.currency, paymentId: payment._id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/payments/razorpay/verify
exports.verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentId } = req.body;

    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(sign).digest('hex');

    if (expected !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    const payment = await Payment.findByIdAndUpdate(paymentId, {
      gatewayPaymentId: razorpay_payment_id,
      gatewaySignature: razorpay_signature,
      status: 'success', paidAt: new Date(),
    }, { new: true });

    await Ride.findByIdAndUpdate(payment.ride, { paymentStatus: 'paid', payment: payment._id });

    const user = await User.findById(req.user._id);
    if (user.email) await sendPaymentSuccess(user.email, { amount: payment.amount, bookingId: payment.ride, transactionId: razorpay_payment_id });

    res.json({ success: true, message: 'Payment verified', data: payment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/payments/stripe/create-intent  (for global users)
exports.createStripeIntent = async (req, res) => {
  try {
    const { rideId, currency = 'usd' } = req.body;
    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });

    const intent = await stripe.paymentIntents.create({
      amount: Math.round(ride.finalFare * 100),
      currency,
      metadata: { rideId, bookingId: ride.bookingId },
    });

    const payment = await Payment.create({
      ride: rideId, customer: req.user._id,
      amount: ride.finalFare, currency: currency.toUpperCase(),
      gateway: 'stripe', gatewayOrderId: intent.id, status: 'pending',
    });

    res.json({ success: true, clientSecret: intent.client_secret, paymentId: payment._id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/payments/wallet/pay  (pay using wallet balance)
exports.payWithWallet = async (req, res) => {
  try {
    const { rideId } = req.body;
    const ride = await Ride.findById(rideId);
    const user = await User.findById(req.user._id);

    if (user.wallet < ride.finalFare) {
      return res.status(400).json({ success: false, message: 'Insufficient wallet balance' });
    }

    user.wallet -= ride.finalFare;
    user.totalSpent += ride.finalFare;
    await user.save();

    const payment = await Payment.create({
      ride: rideId, customer: user._id,
      amount: ride.finalFare, method: 'wallet',
      gateway: 'wallet', status: 'success', paidAt: new Date(),
    });

    await Ride.findByIdAndUpdate(rideId, { paymentStatus: 'paid', payment: payment._id });

    res.json({ success: true, data: payment, walletBalance: user.wallet });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/payments/wallet/add  (add money to wallet via Razorpay)
exports.addWalletMoney = async (req, res) => {
  try {
    const { amount } = req.body;
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: 'wallet_' + req.user._id,
    });
    res.json({ success: true, orderId: order.id, amount: order.amount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/payments/wallet/add/verify
exports.verifyWalletAdd = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, amount } = req.body;
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(sign).digest('hex');
    if (expected !== razorpay_signature) return res.status(400).json({ success: false, message: 'Invalid signature' });

    const user = await User.findByIdAndUpdate(req.user._id, { $inc: { wallet: parseFloat(amount) } }, { new: true });
    res.json({ success: true, walletBalance: user.wallet });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADMIN ───────────────────────────────────────────────────

// GET /api/admin/payments
exports.adminGetPayments = async (req, res) => {
  try {
    const { status, gateway, from, to, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (gateway) filter.gateway = gateway;
    if (from && to) filter.createdAt = { $gte: new Date(from), $lte: new Date(to) };

    const payments = await Payment.find(filter)
      .populate('customer', 'name phone').populate('ride', 'bookingId')
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    const total = await Payment.countDocuments(filter);
    res.json({ success: true, data: payments, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/payments/:id/refund
exports.adminRefund = async (req, res) => {
  try {
    const { reason } = req.body;
    const payment = await Payment.findById(req.params.id).populate('customer', 'email name');

    if (payment.gateway === 'razorpay') {
      await razorpay.payments.refund(payment.gatewayPaymentId, { amount: payment.amount * 100, notes: { reason } });
    } else if (payment.gateway === 'stripe') {
      await stripe.refunds.create({ payment_intent: payment.gatewayOrderId });
    } else if (payment.gateway === 'wallet') {
      await User.findByIdAndUpdate(payment.customer._id, { $inc: { wallet: payment.amount } });
    }

    payment.status = 'refunded';
    payment.refundAmount = payment.amount;
    payment.refundReason = reason;
    payment.refundedAt = new Date();
    await payment.save();

    await Ride.findByIdAndUpdate(payment.ride, { paymentStatus: 'refunded' });

    if (payment.customer?.email) {
      await sendRefundNotification(payment.customer.email, { amount: payment.amount, bookingId: payment.ride });
    }

    res.json({ success: true, message: 'Refund processed', data: payment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/payments/revenue-report
exports.revenueReport = async (req, res) => {
  try {
    const { period = 'daily', from, to } = req.query;
    const matchStage = { status: 'success' };
    if (from && to) matchStage.paidAt = { $gte: new Date(from), $lte: new Date(to) };

    const groupBy = period === 'monthly'
      ? { year: { $year: '$paidAt' }, month: { $month: '$paidAt' } }
      : period === 'weekly'
      ? { year: { $year: '$paidAt' }, week: { $week: '$paidAt' } }
      : { year: { $year: '$paidAt' }, month: { $month: '$paidAt' }, day: { $dayOfMonth: '$paidAt' } };

    const report = await Payment.aggregate([
      { $match: matchStage },
      { $group: { _id: groupBy, totalAmount: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
    ]);

    res.json({ success: true, data: report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
