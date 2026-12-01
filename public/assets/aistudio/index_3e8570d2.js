const express = require('express');
const router = express.Router();

const { protectUser, protectCaptain, protectAdmin, requirePermission } = require('../middleware/auth');
const { uploadPhoto, uploadDocument, uploadCmsImage } = require('../utils/cloudinary');

const authCtrl    = require('../controllers/authController');
const userCtrl    = require('../controllers/userController');
const captainCtrl = require('../controllers/captainController');
const rideCtrl    = require('../controllers/rideController');
const payCtrl     = require('../controllers/paymentController');
const supportCtrl = require('../controllers/supportController');
const cmsCtrl     = require('../controllers/cmsController');
const svcCtrl     = require('../controllers/serviceController');

// ═══════════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════════
router.post('/auth/user/verify-otp',    authCtrl.verifyUserOtp);
router.post('/auth/captain/verify-otp', authCtrl.verifyCaptainOtp);
router.post('/auth/admin/login',        authCtrl.adminLogin);

// ═══════════════════════════════════════════════
// PUBLIC
// ═══════════════════════════════════════════════
router.get('/services',          svcCtrl.getServices);
router.get('/services/:id',      svcCtrl.getServiceById);
router.get('/zones',             svcCtrl.getZones);
router.get('/cms',               cmsCtrl.getContent);
router.get('/cms/:key',          cmsCtrl.getContentByKey);
router.post('/support/contact',  supportCtrl.submitContactForm);

// ═══════════════════════════════════════════════
// CUSTOMER (protected)
// ═══════════════════════════════════════════════
router.get('/users/profile',                    protectUser, userCtrl.getProfile);
router.put('/users/profile',                    protectUser, userCtrl.updateProfile);
router.put('/users/photo',                      protectUser, uploadPhoto.single('photo'), userCtrl.updatePhoto);
router.get('/users/wallet',                     protectUser, userCtrl.getWallet);
router.get('/users/notifications',              protectUser, userCtrl.getNotifications);
router.put('/users/notifications/read-all',     protectUser, userCtrl.markAllRead);

router.post('/rides/estimate',                  protectUser, rideCtrl.estimateFare);
router.post('/rides/book',                      protectUser, rideCtrl.bookRide);
router.get('/rides/history',                    protectUser, rideCtrl.getRideHistory);
router.put('/rides/:id/cancel',                 protectUser, rideCtrl.cancelRide);

router.post('/support/ticket',                  protectUser, supportCtrl.createTicket);
router.get('/support/tickets',                  protectUser, supportCtrl.getUserTickets);
router.get('/support/tickets/:id/messages',     protectUser, supportCtrl.getTicketMessages);
router.post('/support/tickets/:id/messages',    protectUser, supportCtrl.sendMessage);

router.post('/payments/razorpay/create-order',  protectUser, payCtrl.createRazorpayOrder);
router.post('/payments/razorpay/verify',        protectUser, payCtrl.verifyRazorpayPayment);
router.post('/payments/stripe/create-intent',   protectUser, payCtrl.createStripeIntent);
router.post('/payments/wallet/pay',             protectUser, payCtrl.payWithWallet);
router.post('/payments/wallet/add',             protectUser, payCtrl.addWalletMoney);
router.post('/payments/wallet/add/verify',      protectUser, payCtrl.verifyWalletAdd);

// ═══════════════════════════════════════════════
// CAPTAIN (protected)
// ═══════════════════════════════════════════════
router.get('/captains/profile',              protectCaptain, captainCtrl.getProfile);
router.put('/captains/profile',              protectCaptain, captainCtrl.updateProfile);
router.put('/captains/photo',                protectCaptain, uploadPhoto.single('photo'), captainCtrl.updatePhoto);
router.post('/captains/documents',           protectCaptain, uploadDocument.fields([
  { name: 'aadhaarFront', maxCount: 1 }, { name: 'aadhaarBack', maxCount: 1 },
  { name: 'drivingLicenseFront', maxCount: 1 }, { name: 'drivingLicenseBack', maxCount: 1 },
  { name: 'bankPassbook', maxCount: 1 }, { name: 'panCard', maxCount: 1 },
]), captainCtrl.uploadDocuments);
router.post('/captains/vehicle',             protectCaptain, captainCtrl.addVehicle);
router.put('/captains/location',             protectCaptain, captainCtrl.updateLocation);
router.put('/captains/toggle-online',        protectCaptain, captainCtrl.toggleOnline);
router.get('/captains/earnings',             protectCaptain, captainCtrl.getEarnings);
router.get('/captains/rides',                protectCaptain, rideCtrl.getCaptainRides);
router.put('/rides/:id/accept',              protectCaptain, rideCtrl.acceptRide);
router.put('/rides/:id/arrived',             protectCaptain, rideCtrl.captainArrived);
router.put('/rides/:id/start',               protectCaptain, rideCtrl.startRide);
router.put('/rides/:id/complete',            protectCaptain, rideCtrl.completeRide);
router.post('/support/captain/ticket',       protectCaptain, supportCtrl.createCaptainTicket);

// ═══════════════════════════════════════════════
// ADMIN (protected + permission-based)
// ═══════════════════════════════════════════════

// Dashboard
router.get('/admin/dashboard/stats',         protectAdmin, requirePermission('dashboard'),    rideCtrl.adminDashboardStats);

// Customers
router.get('/admin/customers',               protectAdmin, requirePermission('customers'),    userCtrl.adminGetUsers);
router.get('/admin/customers/:id',           protectAdmin, requirePermission('customers'),    userCtrl.adminGetUserById);
router.put('/admin/customers/:id/block',     protectAdmin, requirePermission('customers'),    userCtrl.adminBlockUser);
router.put('/admin/customers/:id/unblock',   protectAdmin, requirePermission('customers'),    userCtrl.adminUnblockUser);

// Captains
router.get('/admin/captains',                protectAdmin, requirePermission('captains'),     captainCtrl.adminGetCaptains);
router.get('/admin/captains/:id',            protectAdmin, requirePermission('captains'),     captainCtrl.adminGetCaptainById);
router.put('/admin/captains/:id/approve',    protectAdmin, requirePermission('captains'),     captainCtrl.adminApproveCaptain);
router.put('/admin/captains/:id/reject',     protectAdmin, requirePermission('captains'),     captainCtrl.adminRejectCaptain);
router.put('/admin/captains/:id/suspend',    protectAdmin, requirePermission('captains'),     captainCtrl.adminSuspendCaptain);

// Rides
router.get('/admin/rides',                   protectAdmin, requirePermission('rides'),        rideCtrl.adminGetRides);
router.put('/admin/rides/:id/cancel',        protectAdmin, requirePermission('rides'),        rideCtrl.cancelRide);

// Services
router.post('/admin/services',               protectAdmin, requirePermission('services'),     svcCtrl.adminCreateService);
router.put('/admin/services/:id',            protectAdmin, requirePermission('services'),     svcCtrl.adminUpdateService);
router.put('/admin/services/:id/toggle',     protectAdmin, requirePermission('services'),     svcCtrl.adminToggleService);
router.delete('/admin/services/:id',         protectAdmin, requirePermission('services'),     svcCtrl.adminDeleteService);
router.post('/admin/services/seed',          protectAdmin, requirePermission('settings'),     svcCtrl.seedServices);

// Zones
router.post('/admin/zones',                  protectAdmin, requirePermission('settings'),     svcCtrl.adminCreateZone);
router.put('/admin/zones/:id',               protectAdmin, requirePermission('settings'),     svcCtrl.adminUpdateZone);
router.put('/admin/zones/:id/toggle',        protectAdmin, requirePermission('settings'),     svcCtrl.adminToggleZone);

// Payments
router.get('/admin/payments',                protectAdmin, requirePermission('payments'),     payCtrl.adminGetPayments);
router.post('/admin/payments/:id/refund',    protectAdmin, requirePermission('payments'),     payCtrl.adminRefund);
router.get('/admin/payments/revenue-report', protectAdmin, requirePermission('payments'),     payCtrl.revenueReport);

// Support
router.get('/admin/support/tickets',              protectAdmin, requirePermission('support'), supportCtrl.adminGetTickets);
router.get('/admin/support/tickets/:id',          protectAdmin, requirePermission('support'), supportCtrl.adminGetTicketById);
router.post('/admin/support/tickets/:id/reply',   protectAdmin, requirePermission('support'), supportCtrl.adminReply);
router.put('/admin/support/tickets/:id/resolve',  protectAdmin, requirePermission('support'), supportCtrl.adminResolveTicket);
router.put('/admin/support/tickets/:id/assign',   protectAdmin, requirePermission('support'), supportCtrl.adminAssignTicket);

// CMS
router.get('/admin/cms',                     protectAdmin, requirePermission('cms'),          cmsCtrl.adminGetAllContent);
router.put('/admin/cms/:key',                protectAdmin, requirePermission('cms'),          cmsCtrl.updateContent);
router.post('/admin/cms/bulk',               protectAdmin, requirePermission('cms'),          cmsCtrl.bulkUpdateContent);
router.post('/admin/cms/image',              protectAdmin, requirePermission('cms'),          uploadCmsImage.single('image'), cmsCtrl.uploadCmsImage);
router.post('/admin/cms/seed',               protectAdmin, requirePermission('settings'),     cmsCtrl.seedDefaultContent);

module.exports = router;

// Chatbot + WebRTC
const chatbotCtrl = require('../controllers/chatbotController');
const webrtcCtrl  = require('../controllers/webrtcController');

router.post('/chatbot/message',   chatbotCtrl.chatbotMessage);
router.post('/chatbot/escalate',  chatbotCtrl.escalateToAgent);
router.get('/calls/active',       protectAdmin, webrtcCtrl.getActiveCalls);

// ── PHASE 5 ROUTES ─────────────────────────────────────────

// Captain Registration
router.post('/auth/captain/send-otp',         captainCtrl.sendCaptainOtp);
router.put('/captains/register/details',       protectCaptain, captainCtrl.saveRegistrationDetails);
router.post('/captains/register/documents',    protectCaptain, uploadDocument.fields([
  { name: 'profilePhoto',       maxCount: 1 },
  { name: 'aadharFront',        maxCount: 1 },
  { name: 'aadharBack',         maxCount: 1 },
  { name: 'drivingLicense',     maxCount: 1 },
  { name: 'drivingLicenseBack', maxCount: 1 },
  { name: 'vehicleRC',          maxCount: 1 },
  { name: 'vehicleInsurance',   maxCount: 1 },
  { name: 'panCard',            maxCount: 1 },
  { name: 'bankPassbook',       maxCount: 1 },
  { name: 'voterId',            maxCount: 1 },
  { name: 'voterIdBack',        maxCount: 1 },
]), captainCtrl.saveRegistrationDocuments);
router.put('/captains/register/bank',          protectCaptain, captainCtrl.saveBankDetails);

// Captain Earnings + Payouts
router.get('/captains/earnings/summary',       protectCaptain, captainCtrl.getEarningsSummary);
router.get('/captains/earnings/rides',         protectCaptain, captainCtrl.getEarningsRides);
router.get('/captains/payouts',                protectCaptain, captainCtrl.getCaptainPayouts);
router.post('/captains/payouts/withdraw',      protectCaptain, captainCtrl.requestWithdraw);

// Cash Payment
router.post('/payments/cash',                  protectUser, captainCtrl.recordCashPayment);

// Admin Payouts
router.get('/admin/payouts',                   protectAdmin, requirePermission('payments'), captainCtrl.adminGetPayouts);
router.put('/admin/payouts/:id/mark-paid',     protectAdmin, requirePermission('payments'), captainCtrl.adminMarkPayoutPaid);
router.post('/admin/payouts/run-daily',        protectAdmin, requirePermission('settings'), captainCtrl.runDailyPayout);