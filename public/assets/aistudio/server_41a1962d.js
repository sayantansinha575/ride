const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { setupWebRTCSignaling } = require('./controllers/webrtcController');

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

app.set('io', io);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api', require('./routes/index'));
app.get('/', (req, res) => res.json({ message: 'Vegam API running', version: '1.0.0' }));

// Socket.io — rides + chat + WebRTC signaling
io.on('connection', (socket) => {
  // Register user for routing
  socket.on('register_socket', ({ userId }) => {
    socket.join(userId);
    socket.data.userId = userId;
  });

  // Ride tracking
  socket.on('join_user',    (id) => socket.join(id));
  socket.on('join_captain', (id) => socket.join(id));
  socket.on('join_ticket',  (id) => socket.join('ticket_' + id));
  socket.on('join_call',    (id) => socket.join('call_' + id));

  socket.on('captain_location', ({ rideId, lat, lng }) => {
    socket.to(rideId).emit('captain_location_update', { lat, lng });
  });

  // Live chat (support)
  socket.on('chat_message', ({ ticketId, message, senderType, senderId }) => {
    io.to('ticket_' + ticketId).emit('new_message', { message, senderType, senderId, time: new Date() });
  });

  // WebRTC signaling
  socket.on('webrtc:call_request',  (data) => io.to(data.receiverId).emit('webrtc:incoming_call', data));
  socket.on('webrtc:call_accepted', (data) => io.to(data.callerId).emit('webrtc:call_accepted', data));
  socket.on('webrtc:call_rejected', (data) => io.to(data.callerId).emit('webrtc:call_rejected', data));
  socket.on('webrtc:offer',         (data) => io.to(data.targetId).emit('webrtc:offer', data));
  socket.on('webrtc:answer',        (data) => io.to(data.targetId).emit('webrtc:answer', data));
  socket.on('webrtc:ice_candidate', (data) => io.to(data.targetId).emit('webrtc:ice_candidate', data));
  socket.on('webrtc:end_call',      (data) => io.to(data.targetId).emit('webrtc:call_ended', data));
  socket.on('webrtc:media_state',   (data) => io.to(data.targetId).emit('webrtc:media_state', data));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log('Vegam server running on port ' + PORT));

require('./cronJobs');