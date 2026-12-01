const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.BREVO_SMTP_HOST,
  port: parseInt(process.env.BREVO_SMTP_PORT),
  auth: {
    user: process.env.BREVO_SMTP_USER,
    pass: process.env.BREVO_SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  await transporter.sendMail({
    from: `"${process.env.BREVO_FROM_NAME}" <${process.env.BREVO_FROM_EMAIL}>`,
    to,
    subject,
    html,
  });
};

// Booking confirmation
exports.sendBookingConfirmation = (to, data) => sendEmail({
  to,
  subject: `Vegam Booking Confirmed — ${data.bookingId}`,
  html: `<h2>Booking Confirmed!</h2><p>Your booking <b>${data.bookingId}</b> is confirmed.</p><p>Pickup: ${data.pickup}</p><p>Drop: ${data.dropoff}</p><p>Estimated fare: ₹${data.fare}</p>`,
});

// Captain approved
exports.sendCaptainApproval = (to, name) => sendEmail({
  to,
  subject: 'Vegam — Your account is approved! 🎉',
  html: `<h2>Congratulations ${name}!</h2><p>Your Vegam captain account has been approved. You can now start accepting rides.</p>`,
});

// Captain rejected
exports.sendCaptainRejection = (to, name, reason) => sendEmail({
  to,
  subject: 'Vegam — Application Update',
  html: `<h2>Hi ${name},</h2><p>We were unable to approve your application at this time.</p><p><b>Reason:</b> ${reason}</p><p>Please re-submit with correct documents or contact support.</p>`,
});

// Support ticket auto-reply
exports.sendTicketConfirmation = (to, ticketId) => sendEmail({
  to,
  subject: `Vegam Support — Ticket ${ticketId} Received`,
  html: `<h2>We received your request!</h2><p>Ticket ID: <b>${ticketId}</b></p><p>Our support team will respond within 24 hours.</p>`,
});

// Admin reply to support ticket
exports.sendSupportReply = (to, ticketId, message) => sendEmail({
  to,
  subject: `Vegam Support — Reply on Ticket ${ticketId}`,
  html: `<h2>Update on your support ticket ${ticketId}</h2><p>${message}</p>`,
});

// Contact form auto-reply
exports.sendContactFormReply = (to, name) => sendEmail({
  to,
  subject: 'Vegam — We received your message',
  html: `<h2>Hi ${name},</h2><p>Thank you for reaching out. Our team will get back to you within 24 hours.</p>`,
});

// Payment success
exports.sendPaymentSuccess = (to, data) => sendEmail({
  to,
  subject: `Vegam Payment Confirmed — ₹${data.amount}`,
  html: `<h2>Payment Successful!</h2><p>Amount: ₹${data.amount}</p><p>Booking: ${data.bookingId}</p><p>Transaction ID: ${data.transactionId}</p>`,
});

// Refund processed
exports.sendRefundNotification = (to, data) => sendEmail({
  to,
  subject: `Vegam — Refund of ₹${data.amount} Processed`,
  html: `<h2>Refund Processed</h2><p>₹${data.amount} has been refunded for booking ${data.bookingId}.</p><p>It will reflect in 3–5 business days.</p>`,
});
