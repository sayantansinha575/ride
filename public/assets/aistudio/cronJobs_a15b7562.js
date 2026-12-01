// cronJobs.js
// Place at: C:\vegam\vegam\backend\cronJobs.js
// Runs automatic tasks on schedule
//
// SETUP:
// 1. npm install node-cron   (run in backend folder)
// 2. Add this line to server.js:
//    require('./cronJobs');
// ============================================================

const cron = require('node-cron');
const axios = require('axios');

const BASE_URL = `http://localhost:${process.env.PORT || 5000}/api`;

// ─────────────────────────────────────────────────────────────
// DAILY PAYOUT — Every day at 11:00 PM
// All captains' day earnings → payout records created
// Admin reviews next morning → marks paid after NEFT/Razorpay
// ─────────────────────────────────────────────────────────────
cron.schedule('0 23 * * *', async () => {
  console.log('[CRON] Running daily payout job —', new Date().toLocaleString('en-IN'));
  try {
    // Use internal admin token — generate a long-lived one
    // OR call the function directly
    const AdminUser = require('./models/AdminUser');
    const jwt = require('jsonwebtoken');

    const admin = await AdminUser.findOne({ email: process.env.ADMIN_EMAIL });
    if (!admin) { console.log('[CRON] Admin not found, skipping'); return; }

    const token = jwt.sign(
      { id: admin._id, role: 'admin', permissions: ['settings', 'payments'] },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    const res = await axios.post(
      `${BASE_URL}/admin/payouts/run-daily`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );

    console.log('[CRON] Daily payout complete:', res.data.message);
    if (res.data.results?.length > 0) {
      res.data.results.forEach(r => {
        console.log(`  → ${r.captain}: ₹${r.amount}`);
      });
    }
  } catch (err) {
    console.error('[CRON] Daily payout failed:', err.message);
  }
}, {
  timezone: 'Asia/Kolkata'
});

// ─────────────────────────────────────────────────────────────
// CLEANUP — Every day at midnight: clear expired OTPs
// ─────────────────────────────────────────────────────────────
cron.schedule('0 0 * * *', async () => {
  try {
    const Captain = require('./models/Captain');
    const User    = require('./models/User');
    await Captain.updateMany({ otpExpiry: { $lt: new Date() } }, { $unset: { otp: 1, otpExpiry: 1 } });
    await User.updateMany(   { otpExpiry: { $lt: new Date() } }, { $unset: { otp: 1, otpExpiry: 1 } });
    console.log('[CRON] Expired OTPs cleared');
  } catch (err) {
    console.error('[CRON] OTP cleanup failed:', err.message);
  }
}, { timezone: 'Asia/Kolkata' });

console.log('[CRON] Scheduled jobs active — Daily payout: 11 PM IST');
