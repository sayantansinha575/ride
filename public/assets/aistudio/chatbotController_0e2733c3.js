const ChatMessage = require('../models/ChatMessage');
const SupportTicket = require('../models/SupportTicket');

// Knowledge base for Vegam platform
const VEGAM_SYSTEM_PROMPT = `You are Vega, the AI support assistant for Vegam — a global multi-service mobility platform.

ABOUT VEGAM:
- Services: Bike taxi, Auto rickshaw, E-rickshaw, Cycle taxi, Cab (economy/premium), Mini truck, Tempo, Home shifting, Labour help, Parcel delivery, Airport transfer
- Available in multiple cities across India, expanding globally
- App available on Play Store and App Store
- Website: vegam.app

PRICING (approximate):
- Bike taxi: Base ₹15 + ₹8/km, minimum ₹25
- Auto: Base ₹20 + ₹12/km, minimum ₹30
- Cab economy: Base ₹40 + ₹14/km, minimum ₹60
- Cab premium: Base ₹80 + ₹20/km, minimum ₹120
- Mini truck: Base ₹150 + ₹18/km, minimum ₹200
- Home shifting: Base ₹800 + ₹25/km, minimum ₹1000
- Labour: ₹200 flat minimum
- Parcel: Base ₹30 + ₹9/km, minimum ₹40

PAYMENT METHODS: Cash, UPI, Wallet, Credit/Debit card

CAPTAIN REGISTRATION: Apply at vegam.app/captain/register — submit Aadhaar, Driving License, vehicle RC, insurance. Approval takes 2-3 business days.

SUPPORT: support@vegam.app | In-app chat | This AI chat

HOW TO BOOK: Open app or website → Select service → Enter pickup & drop → Confirm fare → Get matched with captain → Track live

CANCELLATION: Free cancellation within 2 minutes of booking. After captain arrives, cancellation fee may apply.

REFUNDS: Processed in 3-5 business days to original payment method or wallet.

RULES:
- Be helpful, friendly, and concise
- If you cannot resolve an issue (payment disputes, account bans, serious complaints), say: "I'm connecting you to a live agent now."
- For booking issues with a specific ride, ask for the booking ID
- Always respond in the same language the user writes in
- Keep responses short and clear — max 3-4 sentences unless explaining steps`;

// POST /api/chatbot/message
exports.chatbotMessage = async (req, res) => {
  try {
    const { message, sessionId, history = [] } = req.body;

    // Build messages for Claude API
    const messages = [
      ...history.slice(-8).map(h => ({ role: h.role, content: h.content })),
      { role: 'user', content: message },
    ];

    // Call Claude API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 400,
        system: VEGAM_SYSTEM_PROMPT,
        messages,
      }),
    });

    const data = await response.json();
    const botReply = data.content?.[0]?.text || 'Sorry, I could not process your request. Please try again.';

    // Check if bot wants to escalate to human agent
    const needsAgent = botReply.toLowerCase().includes("connecting you to a live agent") ||
                       botReply.toLowerCase().includes("live agent") ||
                       message.toLowerCase().includes("human") ||
                       message.toLowerCase().includes("agent") ||
                       message.toLowerCase().includes("person");

    res.json({
      success: true,
      reply: botReply,
      needsAgent,
      sessionId,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/chatbot/escalate  — create ticket and connect to live agent
exports.escalateToAgent = async (req, res) => {
  try {
    const { sessionId, chatHistory, customerName, customerEmail, subject } = req.body;

    // Create support ticket with chat history
    const ticket = await SupportTicket.create({
      raisedBy: 'contact_form',
      contactName: customerName || 'Website Visitor',
      contactEmail: customerEmail || null,
      subject: subject || 'Live chat escalation',
      description: chatHistory?.map(h => `${h.role}: ${h.content}`).join('\n') || 'Customer requested live agent',
      category: 'general_query',
      priority: 'high',
    });

    // Save chat messages
    if (chatHistory?.length) {
      const msgs = chatHistory.map(h => ({
        ticket: ticket._id,
        senderType: h.role === 'user' ? 'customer' : 'bot',
        message: h.content,
      }));
      await ChatMessage.insertMany(msgs);
    }

    // Notify admin via socket
    const io = req.app.get('io');
    if (io) {
      io.emit('new_live_chat_request', {
        ticketId: ticket._id,
        ticketRef: ticket.ticketId,
        customerName: customerName || 'Website Visitor',
      });
    }

    res.json({
      success: true,
      ticketId: ticket._id,
      ticketRef: ticket.ticketId,
      message: 'Connected to live agent. An agent will respond shortly.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
