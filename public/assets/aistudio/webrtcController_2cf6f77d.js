// WebRTC Signaling — handles offer/answer/ICE candidates via Socket.io
// No SIM needed — all calls go through internet (browser-to-browser / app-to-app)

const activeCallSessions = new Map(); // callId -> { caller, receiver, status }

// Called from socket.io in server.js
exports.setupWebRTCSignaling = (io) => {
  io.on('connection', (socket) => {

    // ─── INITIATE CALL ──────────────────────────────────────
    // Customer/Captain initiates call to support agent or to each other
    socket.on('webrtc:call_request', ({ callId, callerId, callerName, callerType, receiverId, receiverType, callType }) => {
      // callType: 'voice' or 'video'
      // callerType / receiverType: 'customer' | 'captain' | 'agent'

      activeCallSessions.set(callId, {
        callId, callerId, callerName, callerType,
        receiverId, receiverType, callType,
        status: 'ringing', startedAt: null,
      });

      // Notify receiver
      io.to(receiverId).emit('webrtc:incoming_call', {
        callId, callerId, callerName, callerType, callType,
      });

      console.log(`Call ${callId}: ${callerType} ${callerId} → ${receiverType} ${receiverId} [${callType}]`);
    });

    // ─── CALL ACCEPTED ──────────────────────────────────────
    socket.on('webrtc:call_accepted', ({ callId, receiverId }) => {
      const session = activeCallSessions.get(callId);
      if (session) {
        session.status = 'active';
        session.startedAt = new Date();
        activeCallSessions.set(callId, session);
        io.to(session.callerId).emit('webrtc:call_accepted', { callId });
      }
    });

    // ─── CALL REJECTED ──────────────────────────────────────
    socket.on('webrtc:call_rejected', ({ callId, reason }) => {
      const session = activeCallSessions.get(callId);
      if (session) {
        io.to(session.callerId).emit('webrtc:call_rejected', { callId, reason: reason || 'busy' });
        activeCallSessions.delete(callId);
      }
    });

    // ─── SDP OFFER (from caller) ─────────────────────────────
    socket.on('webrtc:offer', ({ callId, targetId, sdp }) => {
      io.to(targetId).emit('webrtc:offer', { callId, sdp, fromId: socket.data.userId });
    });

    // ─── SDP ANSWER (from receiver) ──────────────────────────
    socket.on('webrtc:answer', ({ callId, targetId, sdp }) => {
      io.to(targetId).emit('webrtc:answer', { callId, sdp });
    });

    // ─── ICE CANDIDATES ─────────────────────────────────────
    socket.on('webrtc:ice_candidate', ({ callId, targetId, candidate }) => {
      io.to(targetId).emit('webrtc:ice_candidate', { callId, candidate });
    });

    // ─── END CALL ────────────────────────────────────────────
    socket.on('webrtc:end_call', ({ callId, endedBy }) => {
      const session = activeCallSessions.get(callId);
      if (session) {
        const duration = session.startedAt ? Math.round((Date.now() - session.startedAt) / 1000) : 0;
        // Notify the other party
        const otherParty = endedBy === session.callerId ? session.receiverId : session.callerId;
        io.to(otherParty).emit('webrtc:call_ended', { callId, duration });
        activeCallSessions.delete(callId);
      }
    });

    // ─── MUTE/UNMUTE / CAMERA ON/OFF ────────────────────────
    socket.on('webrtc:media_state', ({ callId, targetId, audioEnabled, videoEnabled }) => {
      io.to(targetId).emit('webrtc:media_state', { callId, audioEnabled, videoEnabled });
    });

    // Register socket with user ID for routing
    socket.on('register_socket', ({ userId, userType }) => {
      socket.data.userId = userId;
      socket.data.userType = userType;
      socket.join(userId); // join room with userId so messages can be routed
    });
  });
};

// GET /api/calls/active  (admin can see active calls)
exports.getActiveCalls = (req, res) => {
  res.json({ success: true, data: Array.from(activeCallSessions.values()) });
};
