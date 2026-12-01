// Run this ONCE to create first super admin
// CMD lo: cd C:\vegam\backend && node config/createAdmin.js

require('dotenv').config();
const mongoose = require('mongoose');
const AdminUser = require('../models/AdminUser');

async function createAdmin() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected...');

  const existing = await AdminUser.findOne({ email: process.env.ADMIN_EMAIL });
  if (existing) {
    console.log('Admin already exists! Email:', existing.email);
    process.exit(0);
  }

  const admin = await AdminUser.create({
    name: 'Super Admin',
    email: process.env.ADMIN_EMAIL || 'admin@vegam.app',
    password: process.env.ADMIN_PASSWORD || 'admin123456',
    role: 'super_admin',
  });

  console.log('');
  console.log('✅ Admin created successfully!');
  console.log('   Email:   ', admin.email);
  console.log('   Password:', process.env.ADMIN_PASSWORD || 'admin123456');
  console.log('   Role:    ', admin.role);
  console.log('');
  console.log('Now open: http://localhost:3001 and login!');
  process.exit(0);
}

createAdmin().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
