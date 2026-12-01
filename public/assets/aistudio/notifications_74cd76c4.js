// notifications.js
// Place at: C:\vegam\vegam\backend\utils\notifications.js
// Push notifications via Firebase Admin SDK + in-app Socket.io notifications

const admin = require('firebase-admin');
const Notification = require('../models/Notification');

// Firebase Admin init (run once)
let firebaseInitialized = false;
const initFirebase = () => {
  if (firebaseInitialized || !process.env.FIREBASE_SERVICE_ACCOUNT) return;
  try {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
    firebaseInitialized = true;
    console.log('[FCM] Firebase Admin initialized');
  } catch (err) {
    console.warn('[FCM] Firebase init failed — push notifications disabled:', err.message);
  }
};
initFirebase();

// ─── Send Push via FCM ─────────────────────────────────────────────────────
const sendPush = async ({ fcmToken, title, body, data = {} }) => {
  if (!firebaseInitialized || !fcmToken) return { skipped: true };
  try {
    const message = {
      token: fcmToken,
      notification: { title, body },
      data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])),
      android: { priority: 'high', notification: { sound: 'default', channelId: 'vegam_default' } },
      apns: { payload: { aps: { sound: 'default', badge: 1 } } },
    };
    const res = await admin.messaging().send(message);
    return { success: true, messageId: res };
  } catch (err) {
    console.error('[FCM] Push send failed:', err.message);
    return { success: false, error: err.message };
  }
};

// ─── Save to DB + emit via Socket ─────────────────────────────────────────
const saveAndEmit = async ({ io, userId, userType = 'user', title, body, type, data = {} }) => {
  try {
    const notif = await Notification.create({
      userId, userType, title, body, type,
      data, isRead: false,
    });

    // Emit via Socket.io if io instance available
    if (io) {
      io.to(`${userType}_${userId}`).emit('notification', {
        _id: notif._id,
        title, body, type, data,
        createdAt: notif.createdAt,
      });
    }
    return notif;
  } catch (err) {
    console.error('[Notification] Save failed:', err.message);
    return null;
  }
};

// ─── Main notify function (push + db + socket) ─────────────────────────────
const notify = async ({ io, user, userType = 'user', title, body, type, data = {}, push = true }) => {
  // 1. Save + socket emit
  await saveAndEmit({ io, userId: user._id, userType, title, body, type, data });

  // 2. FCM push (if token available)
  if (push && user.fcmToken) {
    await sendPush({ fcmToken: user.fcmToken, title, body, data });
  }
};

// ─── Predefined Notification Types ────────────────────────────────────────

// Customer: Ride booked
const notifyRideBooked = async ({ io, user, ride }) => {
  await notify({
    io, user, userType: 'user',
    title: '🏍️ Ride Confirmed!',
    body: `${ride.rideId} confirmed. Captain assign avutunnadu.`,
    type: 'ride_booked',
    data: { rideId: String(ride._id), rideCode: ride.rideId },
  });
};

// Customer: Captain assigned
const notifyCaptainAssigned = async ({ io, user, ride, captain }) => {
  await notify({
    io, user, userType: 'user',
    title: '✅ Captain Assigned!',
    body: `${captain.name} mee location ki vachestunnadu.`,
    type: 'captain_assigned',
    data: { rideId: String(ride._id), captainName: captain.name },
  });
};

// Customer: Captain arrived
const notifyCaptainArrived = async ({ io, user, ride }) => {
  await notify({
    io, user, userType: 'user',
    title: '📍 Captain Arrived!',
    body: `Captain mee location ki reached. Ride start cheyyataniki ready ga unnadu.`,
    type: 'captain_arrived',
    data: { rideId: String(ride._id) },
  });
};

// Customer: Ride complete
const notifyRideComplete = async ({ io, user, ride }) => {
  await notify({
    io, user, userType: 'user',
    title: '🎉 Ride Complete!',
    body: `${ride.rideId} complete ayyindi. ₹${ride.fare?.total} payment cheyyandi.`,
    type: 'ride_complete',
    data: { rideId: String(ride._id) },
  });
};

// Captain: New ride request
const notifyNewRideRequest = async ({ io, captain, ride }) => {
  await notify({
    io, user: captain, userType: 'captain',
    title: '🆕 New Ride Request!',
    body: `${ride.serviceType} — ₹${ride.fare?.total}. 30 seconds lo accept cheyyandi!`,
    type: 'new_ride_request',
    data: { rideId: String(ride._id), fare: String(ride.fare?.total) },
  });
};

// Captain: Payout processed
const notifyPayoutProcessed = async ({ io, captain, payout }) => {
  await notify({
    io, user: captain, userType: 'captain',
    title: '💰 Payout Processed!',
    body: `₹${payout.amount} mee bank account ki transfer ayyindi.`,
    type: 'payout_processed',
    data: { payoutId: String(payout._id), amount: String(payout.amount) },
  });
};

// Captain: Account approved
const notifyCaptainApproved = async ({ io, captain }) => {
  await notify({
    io, user: captain, userType: 'captain',
    title: '🎉 Account Approved!',
    body: 'Mee Vegam Captain account approved! Online toggle chesi rides start cheyyandi.',
    type: 'captain_approved',
    data: {},
  });
};

// Admin: High demand alert
const notifyAdminHighDemand = async ({ io, zone, pendingRides }) => {
  if (!io) return;
  io.to('admin_room').emit('notification', {
    title: '⚡ High Demand Alert!',
    body: `${zone} lo ${pendingRides} rides pending. Captains available ledu.`,
    type: 'high_demand',
    data: { zone, pendingRides: String(pendingRides) },
  });
};

module.exports = {
  notify,
  sendPush,
  saveAndEmit,
  notifyRideBooked,
  notifyCaptainAssigned,
  notifyCaptainArrived,
  notifyRideComplete,
  notifyNewRideRequest,
  notifyPayoutProcessed,
  notifyCaptainApproved,
  notifyAdminHighDemand,
};

/*
══════════════════════════════════════════════════════
USAGE in controllers:
══════════════════════════════════════════════════════

const {
  notifyRideBooked,
  notifyCaptainAssigned,
  notifyRideComplete,
  notifyNewRideRequest,
} = require('../utils/notifications');

// In rideController.js — book ride:
await notifyRideBooked({ io: req.app.get('io'), user, ride });

// In rideController.js — captain accepts:
await notifyCaptainAssigned({ io: req.app.get('io'), user, ride, captain });

// In rideController.js — ride complete:
await notifyRideComplete({ io: req.app.get('io'), user, ride });

// In rideController.js — new request to captain:
await notifyNewRideRequest({ io: req.app.get('io'), captain, ride });

══════════════════════════════════════════════════════
.env lo add cheyyandi:
══════════════════════════════════════════════════════

FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"..."}
(Firebase console → Project Settings → Service Accounts → Generate new private key)

Firebase lekapothe → push notifications skip avutayi, Socket.io + DB notifications work avutayi.
══════════════════════════════════════════════════════
*/
