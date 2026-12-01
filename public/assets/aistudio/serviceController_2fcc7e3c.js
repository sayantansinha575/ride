const Service = require('../models/Service');
const Zone = require('../models/Zone');

// ─── SERVICES ────────────────────────────────────────────────

// GET /api/services  (public — homepage service list)
exports.getServices = async (req, res) => {
  try {
    const { zoneId } = req.query;
    const filter = { isActive: true };
    if (zoneId) filter.availableZones = zoneId;
    const services = await Service.find(filter).sort({ sortOrder: 1 });
    res.json({ success: true, data: services });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/services/:id
exports.getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id).populate('availableZones', 'name state');
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/services  (admin creates service)
exports.adminCreateService = async (req, res) => {
  try {
    const service = await Service.create(req.body);
    res.status(201).json({ success: true, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/services/:id
exports.adminUpdateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/services/:id/toggle
exports.adminToggleService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    service.isActive = !service.isActive;
    await service.save();
    res.json({ success: true, isActive: service.isActive });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/admin/services/:id
exports.adminDeleteService = async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ZONES ───────────────────────────────────────────────────

// GET /api/zones  (public)
exports.getZones = async (req, res) => {
  try {
    const zones = await Zone.find({ isActive: true }).select('name state country');
    res.json({ success: true, data: zones });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/zones
exports.adminCreateZone = async (req, res) => {
  try {
    const zone = await Zone.create(req.body);
    res.status(201).json({ success: true, data: zone });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/zones/:id
exports.adminUpdateZone = async (req, res) => {
  try {
    const zone = await Zone.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: zone });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/zones/:id/toggle
exports.adminToggleZone = async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);
    zone.isActive = !zone.isActive;
    await zone.save();
    res.json({ success: true, isActive: zone.isActive });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Seed default services
exports.seedServices = async (req, res) => {
  try {
    const defaults = [
      { name: 'Bike Taxi', slug: 'bike-taxi', category: 'ride', vehicleType: 'bike', description: 'Quick and affordable bike rides', pricing: { baseFare: 15, perKm: 8, minimumFare: 25, platformCommission: 20 }, sortOrder: 1, isActive: true },
      { name: 'Auto Rickshaw', slug: 'auto', category: 'ride', vehicleType: 'auto', description: 'Comfortable auto rides', pricing: { baseFare: 20, perKm: 12, minimumFare: 30, platformCommission: 18 }, sortOrder: 2, isActive: true },
      { name: 'E-Rickshaw', slug: 'erickshaw', category: 'ride', vehicleType: 'erickshaw', description: 'Eco-friendly electric rides', pricing: { baseFare: 15, perKm: 7, minimumFare: 20, platformCommission: 15 }, sortOrder: 3, isActive: true },
      { name: 'Cycle Taxi', slug: 'cycle', category: 'ride', vehicleType: 'cycle', description: 'Eco ride for short distances', pricing: { baseFare: 10, perKm: 5, minimumFare: 15, platformCommission: 15 }, sortOrder: 4, isActive: true },
      { name: 'Cab (Economy)', slug: 'cab-economy', category: 'ride', vehicleType: 'sedan', description: 'Affordable car rides', pricing: { baseFare: 40, perKm: 14, minimumFare: 60, platformCommission: 20 }, sortOrder: 5, isActive: true },
      { name: 'Cab (Premium)', slug: 'cab-premium', category: 'ride', vehicleType: 'suv', description: 'Premium SUV rides', pricing: { baseFare: 80, perKm: 20, minimumFare: 120, platformCommission: 22 }, sortOrder: 6, isActive: true },
      { name: 'Mini Truck', slug: 'mini-truck', category: 'transport', vehicleType: 'mini_truck', description: 'Small goods transport', pricing: { baseFare: 150, perKm: 18, minimumFare: 200, platformCommission: 15 }, sortOrder: 7, isActive: true },
      { name: 'Tempo / Goods', slug: 'tempo', category: 'transport', vehicleType: 'tempo', description: 'Medium transport for shifting', pricing: { baseFare: 300, perKm: 22, minimumFare: 400, platformCommission: 15 }, sortOrder: 8, isActive: true },
      { name: 'Home Shifting', slug: 'home-shifting', category: 'transport', vehicleType: 'truck', description: 'Complete home relocation service', pricing: { baseFare: 800, perKm: 25, minimumFare: 1000, platformCommission: 12 }, sortOrder: 9, isActive: true },
      { name: 'Labour Help', slug: 'labour', category: 'labour', vehicleType: 'labour', description: 'Loading, unloading and manual labour', pricing: { baseFare: 200, perKm: 0, minimumFare: 200, platformCommission: 10 }, sortOrder: 10, isActive: true },
      { name: 'Parcel Delivery', slug: 'parcel', category: 'delivery', vehicleType: 'bike', description: 'Fast local parcel delivery', pricing: { baseFare: 30, perKm: 9, minimumFare: 40, platformCommission: 18 }, sortOrder: 11, isActive: true },
      { name: 'Airport Transfer', slug: 'airport', category: 'ride', vehicleType: 'sedan', description: 'Reliable airport pickups and drops', pricing: { baseFare: 200, perKm: 15, minimumFare: 250, platformCommission: 20 }, sortOrder: 12, isActive: true },
    ];

    for (const s of defaults) {
      await Service.findOneAndUpdate({ slug: s.slug }, s, { upsert: true });
    }
    res.json({ success: true, message: `${defaults.length} services seeded` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
