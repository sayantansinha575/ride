const SupportTicket = require('../models/SupportTicket');
const ChatMessage = require('../models/ChatMessage');
const { sendTicketConfirmation, sendSupportReply, sendContactFormReply } = require('../utils/email');

// POST /api/support/contact  (public contact form — no login needed)
exports.submitContactForm = async (req, res) => {
  try {
    const { name, email, phone, subject, description, category } = req.body;
    const ticket = await SupportTicket.create({
      raisedBy: 'contact_form',
      contactName: name, contactEmail: email, contactPhone: phone,
      subject, description, category: category || 'general_query',
    });
    if (email) {
      await sendTicketConfirmation(email, ticket.ticketId);
      await sendContactFormReply(email, name);
    }
    res.status(201).json({ success: true, message: 'Message received! We will reply within 24 hours.', ticketId: ticket.ticketId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/support/ticket  (logged-in customer raises ticket)
exports.createTicket = async (req, res) => {
  try {
    const { subject, description, category, rideId } = req.body;
    const ticket = await SupportTicket.create({
      raisedBy: 'customer',
      customer: req.user._id,
      ride: rideId || null,
      subject, description, category,
    });
    if (req.user.email) await sendTicketConfirmation(req.user.email, ticket.ticketId);
    res.status(201).json({ success: true, data: ticket });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/support/captain/ticket  (captain raises ticket)
exports.createCaptainTicket = async (req, res) => {
  try {
    const { subject, description, category, rideId } = req.body;
    const ticket = await SupportTicket.create({
      raisedBy: 'captain',
      captain: req.captain._id,
      ride: rideId || null,
      subject, description, category,
    });
    res.status(201).json({ success: true, data: ticket });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/support/tickets  (customer — their own tickets)
exports.getUserTickets = async (req, res) => {
  try {
    const tickets = await SupportTicket.find({ customer: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ success: true, data: tickets });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/support/tickets/:id/messages  (get chat for a ticket)
exports.getTicketMessages = async (req, res) => {
  try {
    const messages = await ChatMessage.find({ ticket: req.params.id })
      .sort({ createdAt: 1 });
    res.json({ success: true, data: messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/support/tickets/:id/messages  (customer sends message)
exports.sendMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const msg = await ChatMessage.create({
      ticket: req.params.id,
      senderType: 'customer',
      sender: req.user._id,
      message,
    });
    // Emit via socket to admin
    const io = req.app.get('io');
    if (io) io.to(`ticket_${req.params.id}`).emit('new_message', msg);
    res.status(201).json({ success: true, data: msg });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADMIN ───────────────────────────────────────────────────

// GET /api/admin/support/tickets
exports.adminGetTickets = async (req, res) => {
  try {
    const { status, priority, raisedBy, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (raisedBy) filter.raisedBy = raisedBy;

    const tickets = await SupportTicket.find(filter)
      .populate('customer', 'name phone email')
      .populate('captain', 'name phone')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(parseInt(limit));
    const total = await SupportTicket.countDocuments(filter);
    res.json({ success: true, data: tickets, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/support/tickets/:id
exports.adminGetTicketById = async (req, res) => {
  try {
    const ticket = await SupportTicket.findById(req.params.id)
      .populate('customer', 'name phone email')
      .populate('captain', 'name phone email')
      .populate('ride');
    const messages = await ChatMessage.find({ ticket: req.params.id }).sort({ createdAt: 1 });
    res.json({ success: true, data: { ticket, messages } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/support/tickets/:id/reply  (admin replies via web — no SIM)
exports.adminReply = async (req, res) => {
  try {
    const { message } = req.body;
    const ticket = await SupportTicket.findById(req.params.id)
      .populate('customer', 'name email')
      .populate('captain', 'name email');

    const msg = await ChatMessage.create({
      ticket: req.params.id,
      senderType: 'admin',
      sender: req.admin._id,
      message,
    });

    // Send email reply (Brevo — web only, no SIM)
    const recipientEmail = ticket.customer?.email || ticket.captain?.email || ticket.contactEmail;
    if (recipientEmail) {
      await sendSupportReply(recipientEmail, ticket.ticketId, message);
    }

    // Update ticket status
    ticket.status = 'in_progress';
    await ticket.save();

    // Emit via socket
    const io = req.app.get('io');
    if (io) io.to(`ticket_${req.params.id}`).emit('new_message', msg);

    res.status(201).json({ success: true, data: msg });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/support/tickets/:id/resolve
exports.adminResolveTicket = async (req, res) => {
  try {
    const ticket = await SupportTicket.findByIdAndUpdate(req.params.id, {
      status: 'resolved',
      resolvedAt: new Date(),
      resolvedBy: req.admin._id,
      resolutionNote: req.body.note || '',
    }, { new: true });
    res.json({ success: true, data: ticket });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/support/tickets/:id/assign
exports.adminAssignTicket = async (req, res) => {
  try {
    const ticket = await SupportTicket.findByIdAndUpdate(req.params.id, {
      assignedTo: req.body.adminId,
      status: 'in_progress',
    }, { new: true }).populate('assignedTo', 'name');
    res.json({ success: true, data: ticket });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
