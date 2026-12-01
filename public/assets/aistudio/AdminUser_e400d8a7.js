const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminUserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  phone: { type: String },
  photo: { type: String },

  role: {
    type: String,
    enum: ['super_admin', 'support_admin', 'finance_admin', 'operations_admin', 'cms_admin'],
    required: true,
  },

  // Granular permissions (auto-set based on role, can be overridden)
  permissions: {
    dashboard: { type: Boolean, default: true },
    customers: { type: Boolean, default: false },
    captains: { type: Boolean, default: false },
    rides: { type: Boolean, default: false },
    services: { type: Boolean, default: false },
    payments: { type: Boolean, default: false },
    cms: { type: Boolean, default: false },
    support: { type: Boolean, default: false },
    settings: { type: Boolean, default: false },
    adminUsers: { type: Boolean, default: false }, // only super_admin
  },

  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
}, { timestamps: true });

// Hash password before saving
adminUserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);

  // Auto-set permissions based on role
  const rolePermissions = {
    super_admin:      { dashboard: true, customers: true, captains: true, rides: true, services: true, payments: true, cms: true, support: true, settings: true, adminUsers: true },
    support_admin:    { dashboard: true, customers: true, captains: false, rides: true, services: false, payments: false, cms: false, support: true, settings: false, adminUsers: false },
    finance_admin:    { dashboard: true, customers: false, captains: false, rides: true, services: false, payments: true, cms: false, support: false, settings: false, adminUsers: false },
    operations_admin: { dashboard: true, customers: true, captains: true, rides: true, services: true, payments: false, cms: false, support: true, settings: false, adminUsers: false },
    cms_admin:        { dashboard: true, customers: false, captains: false, rides: false, services: false, payments: false, cms: true, support: false, settings: false, adminUsers: false },
  };
  if (this.isNew) this.permissions = rolePermissions[this.role];

  next();
});

// Compare password
adminUserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('AdminUser', adminUserSchema);
