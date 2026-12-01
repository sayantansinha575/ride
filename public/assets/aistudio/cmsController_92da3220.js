const CmsContent = require('../models/CmsContent');

// GET /api/cms?section=homepage  (public — website fetches this)
exports.getContent = async (req, res) => {
  try {
    const filter = {};
    if (req.query.section) filter.section = req.query.section;
    if (req.query.key) filter.key = req.query.key;

    const items = await CmsContent.find(filter).select('-updatedBy -__v');
    // Return as key-value object for easy frontend use
    const result = {};
    items.forEach(item => { result[item.key] = item.value; });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/cms/:key  (get single item)
exports.getContentByKey = async (req, res) => {
  try {
    const item = await CmsContent.findOne({ key: req.params.key });
    if (!item) return res.status(404).json({ success: false, message: 'Content not found' });
    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/cms/:key  (admin updates content)
exports.updateContent = async (req, res) => {
  try {
    const { value, type, label, section } = req.body;
    const item = await CmsContent.findOneAndUpdate(
      { key: req.params.key },
      { value, type, label, section, updatedBy: req.admin._id },
      { new: true, upsert: true }
    );
    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/cms/bulk  (update multiple CMS items at once)
exports.bulkUpdateContent = async (req, res) => {
  try {
    const { items } = req.body; // [{ key, value, type, section, label }]
    const ops = items.map(item => ({
      updateOne: {
        filter: { key: item.key },
        update: { ...item, updatedBy: req.admin._id },
        upsert: true,
      },
    }));
    await CmsContent.bulkWrite(ops);
    res.json({ success: true, message: `${items.length} items updated` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/cms/image  (upload CMS image to Cloudinary)
exports.uploadCmsImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const { key, section, label } = req.body;
    const item = await CmsContent.findOneAndUpdate(
      { key },
      { key, value: req.file.path, type: 'image', section, label, updatedBy: req.admin._id },
      { new: true, upsert: true }
    );
    res.json({ success: true, data: item, url: req.file.path });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/cms  (admin sees all CMS items grouped by section)
exports.adminGetAllContent = async (req, res) => {
  try {
    const items = await CmsContent.find().populate('updatedBy', 'name').sort({ section: 1, key: 1 });
    // Group by section
    const grouped = {};
    items.forEach(item => {
      if (!grouped[item.section]) grouped[item.section] = [];
      grouped[item.section].push(item);
    });
    res.json({ success: true, data: grouped });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Seed default CMS content (run once on setup)
exports.seedDefaultContent = async (req, res) => {
  try {
    const defaults = [
      { key: 'homepage.hero.title', value: 'Your Ride, Your Way', type: 'text', section: 'homepage', label: 'Hero Title' },
      { key: 'homepage.hero.subtitle', value: 'Bikes, Autos, Cabs, Trucks — All in One App', type: 'text', section: 'homepage', label: 'Hero Subtitle' },
      { key: 'homepage.hero.backgroundImage', value: '', type: 'image', section: 'homepage', label: 'Hero Background Image' },
      { key: 'homepage.appDownload.playStoreLink', value: 'https://play.google.com', type: 'link', section: 'homepage', label: 'Play Store Link' },
      { key: 'homepage.appDownload.appStoreLink', value: 'https://apps.apple.com', type: 'link', section: 'homepage', label: 'App Store Link' },
      { key: 'homepage.stats.totalRides', value: '10,000+', type: 'text', section: 'homepage', label: 'Stats: Total Rides' },
      { key: 'homepage.stats.totalCaptains', value: '500+', type: 'text', section: 'homepage', label: 'Stats: Total Captains' },
      { key: 'homepage.stats.citiesServed', value: '20+', type: 'text', section: 'homepage', label: 'Stats: Cities Served' },
      { key: 'footer.copyright', value: '© 2025 Vegam. All rights reserved.', type: 'text', section: 'footer', label: 'Footer Copyright' },
      { key: 'footer.tagline', value: 'Move the world with Vegam', type: 'text', section: 'footer', label: 'Footer Tagline' },
      { key: 'contact.email', value: 'support@vegam.app', type: 'text', section: 'contact', label: 'Support Email' },
      { key: 'contact.phone', value: '', type: 'text', section: 'contact', label: 'Support Phone' },
      { key: 'social.instagram', value: '', type: 'link', section: 'social', label: 'Instagram URL' },
      { key: 'social.twitter', value: '', type: 'link', section: 'social', label: 'Twitter/X URL' },
      { key: 'social.linkedin', value: '', type: 'link', section: 'social', label: 'LinkedIn URL' },
      { key: 'social.youtube', value: '', type: 'link', section: 'social', label: 'YouTube URL' },
      { key: 'page.about.content', value: '<h2>About Vegam</h2><p>Vegam is a global mobility platform...</p>', type: 'richtext', section: 'pages', label: 'About Page Content' },
      { key: 'page.terms.content', value: '<h2>Terms of Service</h2><p>...</p>', type: 'richtext', section: 'pages', label: 'Terms Page Content' },
      { key: 'page.privacy.content', value: '<h2>Privacy Policy</h2><p>...</p>', type: 'richtext', section: 'pages', label: 'Privacy Page Content' },
    ];

    for (const item of defaults) {
      await CmsContent.findOneAndUpdate({ key: item.key }, item, { upsert: true });
    }
    res.json({ success: true, message: `${defaults.length} default CMS items seeded` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
