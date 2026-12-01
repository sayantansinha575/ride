// emailSender.js
// Place at: C:\vegam\vegam\backend\utils\emailSender.js
// Replaces existing utils/email.js — Brevo SMTP + all templates integrated
// Usage: const { sendEmail } = require('./emailSender');

const nodemailer = require('nodemailer');
const templates = require('./emailTemplates');

// ─── Brevo SMTP Transporter ────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  host: 'smtp-relay.brevo.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.BREVO_SMTP_USER,   // your Brevo login email
    pass: process.env.BREVO_SMTP_KEY,    // Brevo SMTP key (not account password)
  },
});

// ─── Core Send Function ────────────────────────────────────────────────────
const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.BREVO_SMTP_USER || !process.env.BREVO_SMTP_KEY) {
    console.warn('[Email] Brevo credentials not set in .env — skipping email send');
    return { skipped: true };
  }
  try {
    const info = await transporter.sendMail({
      from: `"Vegam" <${process.env.BREVO_FROM_EMAIL || 'noreply@vegam.app'}>`,
      to,
      subject,
      html,
    });
    console.log(`[Email] Sent to ${to} — ${subject} — MessageID: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error(`[Email] Failed to send to ${to}:`, err.message);
    return { success: false, error: err.message };
  }
};

// ─── Template Shortcuts ────────────────────────────────────────────────────

// 1. Booking Confirmation
const sendBookingConfirm = async ({ to, ...data }) => {
  const { subject, html } = templates.bookingConfirm(data);
  return sendEmail({ to, subject, html });
};

// 2. OTP Email
const sendOtpEmail = async ({ to, ...data }) => {
  const { subject, html } = templates.otpLogin(data);
  return sendEmail({ to, subject, html });
};

// 3. Ride Complete
const sendRideComplete = async ({ to, ...data }) => {
  const { subject, html } = templates.rideComplete(data);
  return sendEmail({ to, subject, html });
};

// 4. Captain Approved
const sendCaptainApproved = async ({ to, ...data }) => {
  const { subject, html } = templates.captainApproved(data);
  return sendEmail({ to, subject, html });
};

// 5. Captain Rejected
const sendCaptainRejected = async ({ to, ...data }) => {
  const { subject, html } = templates.captainRejected(data);
  return sendEmail({ to, subject, html });
};

// 6. Support Ticket Confirm
const sendSupportTicketConfirm = async ({ to, ...data }) => {
  const { subject, html } = templates.supportTicketConfirm(data);
  return sendEmail({ to, subject, html });
};

module.exports = {
  sendEmail,
  sendBookingConfirm,
  sendOtpEmail,
  sendRideComplete,
  sendCaptainApproved,
  sendCaptainRejected,
  sendSupportTicketConfirm,
};

/*
══════════════════════════════════════════════════════
USAGE EXAMPLES — controllers lo ila use cheyyandi:
══════════════════════════════════════════════════════

const {
  sendBookingConfirm,
  sendRideComplete,
  sendCaptainApproved,
  sendCaptainRejected,
  sendOtpEmail,
  sendSupportTicketConfirm,
} = require('../utils/emailSender');

// Booking confirm:
await sendBookingConfirm({
  to: user.email,
  userName: user.name,
  rideId: ride.rideId,
  serviceType: ride.serviceType,
  pickup: ride.pickup.address,
  drop: ride.drop.address,
  fare: ride.fare.total,
  captainName: captain.name,
  captainPhone: captain.phone,
  vehicleNumber: vehicle.number,
  otp: ride.startOtp,
});

// Ride complete:
await sendRideComplete({
  to: user.email,
  userName: user.name,
  rideId: ride.rideId,
  serviceType: ride.serviceType,
  pickup: ride.pickup.address,
  drop: ride.drop.address,
  fare: ride.fare.total,
  distance: ride.fare.distance,
  duration: ride.duration,
  paymentMethod: payment.method,
  captainName: captain.name,
});

// Captain approved (from admin panel):
await sendCaptainApproved({
  to: captain.email,
  captainName: captain.name,
  phone: captain.phone,
});

// Captain rejected:
await sendCaptainRejected({
  to: captain.email,
  captainName: captain.name,
  reason: 'Driving license unclear ga undi. Clear photo re-upload cheyyandi.',
});

// OTP email:
await sendOtpEmail({
  to: user.email,
  name: user.name,
  otp: generatedOtp,
  purpose: 'login',
});

// Support ticket:
await sendSupportTicketConfirm({
  to: user.email,
  userName: user.name,
  ticketId: ticket.ticketId,
  issue: ticket.description,
});

══════════════════════════════════════════════════════
.env lo add cheyyali (backend/.env):
══════════════════════════════════════════════════════

BREVO_SMTP_USER=your_brevo_login@email.com
BREVO_SMTP_KEY=xsmtp-xxxxxxxxxxxxxxxxxxxx
BREVO_FROM_EMAIL=noreply@vegam.app

══════════════════════════════════════════════════════
*/
