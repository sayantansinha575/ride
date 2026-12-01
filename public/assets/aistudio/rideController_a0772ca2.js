const Ride = require('../models/Ride');
const Captain = require('../models/Captain');
const Service = require('../models/Service');
const PromoCode = require('../models/PromoCode');

// POST /api/rides/estimate
// Get fare estimate before booking
exports.estimateFare = async (req, res) => {
  try {
    const { serviceId, distanceKm, durationMin } = req.body;
    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });

    const { baseFare, perKm, perMinute, minimumFare, surgeMultiplier } = service.pricing;
    let fare = baseFare + (perKm * distanceKm) + (perMinute * durationMin);
    if (service.pricing.surgePricing) fare *= surgeMultiplier;
    fare = Math.max(fare, minimumFare);

    res.json({ success: true, estimatedFare: Math.round(fare), breakdown: { baseFare, distanceFare: Math.round(perKm * distanceKm), durationFare: Math.round(perMinute * durationMin) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/rides/book
exports.bookRide = async (req, res) => {
  try {
    const { serviceId, pickup, dropoff, stops, estimatedDistance, estimatedDuration, estimatedFare, paymentMethod, promoCode, notes, isScheduled, scheduledFor } = req.body;

    const service = await Service.findById(serviceId);
    if (!service || !service.isActive) return res.status(400).json({ success: false, message: 'Service not available' });

    let discount = 0;
    let usedPromo = null;
    if (promoCode) {
      const promo = await PromoCode.findOne({ code: promoCode.toUpperCase(), isActive: true, validFrom: { $lte: new Date() }, validUntil: { $gte: new Date() } });
      if (promo && (!promo.totalUsageLimit || promo.usedCount < promo.totalUsageLimit)) {
        discount = promo.discountType === 'flat' ? promo.discountValue : Math.min(estimatedFare * promo.discountValue / 100, promo.maxDiscountAmount || Infinity);
        usedPromo = promoCode;
        promo.usedCount += 1;
        await promo.save();
      }
    }

    const finalFare = Math.max(estimatedFare - discount, 0);
    const commission = Math.round(finalFare * (service.pricing.platformCommission / 100));
    const captainEarning = finalFare - commission;

    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    const ride = await Ride.create({
      customer: req.user._id, service: serviceId,
      pickup, dropoff, stops: stops || [],
      estimatedDistance, estimatedDuration, estimatedFare,
      finalFare, discount, promoCode: usedPromo,
      platformCommission: commission, captainEarning,
      paymentMethod, notes,
      isScheduled: isScheduled || false,
      scheduledFor: isScheduled ? scheduledFor : null,
      rideOtp: otp,
    });

    // Emit socket event to find nearby captains (handled in socket layer)
    const io = req.app.get('io');
    if (io) {
      io.emit('new_ride_request', {
        rideId: ride._id,
        serviceType: service.vehicleType,
        pickup: ride.pickup,
        estimatedFare: ride.estimatedFare,
      });
    }

    res.status(201).json({ success: true, data: ride });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/rides/:id/accept  (captain accepts)
exports.acceptRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride || ride.status !== 'searching') return res.status(400).json({ success: false, message: 'Ride not available' });

    ride.captain = req.captain._id;
    ride.status = 'accepted';
    ride.acceptedAt = new Date();
    await ride.save();

    await Captain.findByIdAndUpdate(req.captain._id, { isAvailable: false });

    const io = req.app.get('io');
    if (io) io.to(ride.customer.toString()).emit('ride_accepted', { rideId: ride._id, captainId: req.captain._id });

    res.json({ success: true, data: ride });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/rides/:id/arrived
exports.captainArrived = async (req, res) => {
  try {
    const ride = await Ride.findByIdAndUpdate(req.params.id, { status: 'arrived', arrivedAt: new Date() }, { new: true });
    const io = req.app.get('io');
    if (io) io.to(ride.customer.toString()).emit('captain_arrived', { rideId: ride._id });
    res.json({ success: true, data: ride });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/rides/:id/start  (verify OTP then start)
exports.startRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (ride.rideOtp !== req.body.otp) return res.status(400).json({ success: false, message: 'Invalid OTP' });
    ride.status = 'started';
    ride.startedAt = new Date();
    await ride.save();

    const io = req.app.get('io');
    if (io) io.to(ride.customer.toString()).emit('ride_started', { rideId: ride._id });

    res.json({ success: true, data: ride });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/rides/:id/complete
exports.completeRide = async (req, res) => {
  try {
    const { actualDistance, actualDuration, finalFare } = req.body;
    const ride = await Ride.findById(req.params.id);

    ride.status = 'completed';
    ride.completedAt = new Date();
    ride.actualDistance = actualDistance;
    ride.actualDuration = actualDuration;
    if (finalFare) ride.finalFare = finalFare;
    await ride.save();

    // Update captain earnings and total rides
    await Captain.findByIdAndUpdate(ride.captain, {
      $inc: { walletBalance: ride.captainEarning, totalEarnings: ride.captainEarning, totalRides: 1 },
      isAvailable: true,
    });

    const io = req.app.get('io');
    if (io) io.to(ride.customer.toString()).emit('ride_completed', { rideId: ride._id, finalFare: ride.finalFare });

    res.json({ success: true, data: ride });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/rides/:id/cancel
exports.cancelRide = async (req, res) => {
  try {
    const { reason, cancelledBy } = req.body;
    const ride = await Ride.findByIdAndUpdate(req.params.id, {
      status: 'cancelled', cancellationReason: reason,
      cancelledBy: cancelledBy || 'customer', cancelledAt: new Date(),
    }, { new: true });

    if (ride.captain) {
      await Captain.findByIdAndUpdate(ride.captain, { isAvailable: true });
    }
    res.json({ success: true, data: ride });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/rides/history  (customer ride history)
exports.getRideHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const rides = await Ride.find({ customer: req.user._id })
      .populate('service', 'name icon').populate('captain', 'name photo phone averageRating')
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    const total = await Ride.countDocuments({ customer: req.user._id });
    res.json({ success: true, data: rides, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/captains/rides  (captain ride history)
exports.getCaptainRides = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const filter = { captain: req.captain._id };
    if (status) filter.status = status;
    const rides = await Ride.find(filter)
      .populate('customer', 'name phone').populate('service', 'name')
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    const total = await Ride.countDocuments(filter);
    res.json({ success: true, data: rides, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADMIN ───────────────────────────────────────────────────

// GET /api/admin/rides
exports.adminGetRides = async (req, res) => {
  try {
    const { status, serviceId, from, to, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (serviceId) filter.service = serviceId;
    if (from && to) filter.createdAt = { $gte: new Date(from), $lte: new Date(to) };

    const rides = await Ride.find(filter)
      .populate('customer', 'name phone').populate('captain', 'name phone')
      .populate('service', 'name').sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(parseInt(limit));
    const total = await Ride.countDocuments(filter);
    res.json({ success: true, data: rides, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/dashboard/stats
exports.adminDashboardStats = async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const [totalRides, todayRides, activeRides, totalCaptains, pendingCaptains, totalUsers, revenue] = await Promise.all([
      Ride.countDocuments(),
      Ride.countDocuments({ createdAt: { $gte: today } }),
      Ride.countDocuments({ status: { $in: ['searching', 'accepted', 'arrived', 'started'] } }),
      Captain.countDocuments({ status: 'approved' }),
      Captain.countDocuments({ status: 'under_review' }),
      require('../models/User').countDocuments(),
      Ride.aggregate([{ $match: { status: 'completed', completedAt: { $gte: today } } }, { $group: { _id: null, total: { $sum: '$platformCommission' } } }]),
    ]);
    res.json({ success: true, data: { totalRides, todayRides, activeRides, totalCaptains, pendingCaptains, totalUsers, todayRevenue: revenue[0]?.total || 0 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
