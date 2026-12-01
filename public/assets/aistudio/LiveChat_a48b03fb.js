import { useState, useRef, useEffect } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import WebRTCCall, { IncomingCallBanner } from './WebRTCCall';

const API_URL    = process.env.REACT_APP_API_URL    || 'http://localhost:5000/api';
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export default function LiveChat({ ticketId, userId, userName, userType = 'customer' }) {
  const [messages, setMessages]   = useState([]);
  const [input, setInput]         = useState('');
  const [connected, setConnected] = useState(false);
  const [agentOnline, setAgentOnline] = useState(false);
  const [inCall, setInCall]       = useState(false);
  const [callType, setCallType]   = useState('voice');
  const [incomingCall, setIncomingCall] = useState(null);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    // Load previous messages
    axios.get(`${API_URL}/support/tickets/${ticketId}/messages`)
      .then(r => setMessages(r.data.data || []))
      .catch(() => {});

    // Connect socket
    socketRef.current = io(SOCKET_URL);
    socketRef.current.on('connect', () => {
      setConnected(true);
      socketRef.current.emit('register_socket', { userId });
      socketRef.current.emit('join_ticket', ticketId);
    });

    socketRef.current.on('new_message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    socketRef.current.on('agent_status', ({ online }) => setAgentOnline(online));

    // Incoming call from agent
    socketRef.current.on('webrtc:incoming_call', (data) => {
      setIncomingCall(data);
    });

    return () => socketRef.current?.disconnect();
  }, [ticketId, userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setInput('');

    socketRef.current.emit('chat_message', {
      ticketId, message: text, senderType: userType, senderId: userId,
    });

    try {
      await axios.post(`${API_URL}/support/tickets/${ticketId}/messages`, { message: text }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('vegam_token')}` },
      });
    } catch {}
  };

  const startCall = (type) => {
    setCallType(type);
    setInCall(true);
  };

  return (
    <div style={styles.container}>
      {/* Incoming call banner */}
      {incomingCall && !inCall && (
        <IncomingCallBanner
          callerName={incomingCall.callerName}
          callType={incomingCall.callType}
          onAccept={() => { setCallType(incomingCall.callType); setInCall(true); setIncomingCall(null); }}
          onReject={() => {
            socketRef.current.emit('webrtc:call_rejected', { callId: incomingCall.callId, callerId: incomingCall.callerId });
            setIncomingCall(null);
          }}
        />
      )}

      {/* Active call overlay */}
      {inCall && (
        <WebRTCCall
          callerId={userId}
          callerName={userName}
          callerType={userType}
          receiverId="support_agent"
          receiverName="Support Agent"
          callType={callType}
          onClose={() => setInCall(false)}
        />
      )}

      {/* Chat header */}
      <div style={styles.header}>
        <div style={styles.headerInfo}>
          <div style={styles.agentAvatar}>S</div>
          <div>
            <div style={styles.agentName}>Support Agent</div>
            <div style={styles.agentStatus}>
              {agentOnline ? '🟢 Online' : '🟡 Will reply soon'}
            </div>
          </div>
        </div>
        <div style={styles.callBtns}>
          <button onClick={() => startCall('voice')} style={styles.callBtn} title="Voice call">📞</button>
          <button onClick={() => startCall('video')} style={styles.callBtn} title="Video call">🎥</button>
        </div>
      </div>

      {/* Messages */}
      <div style={styles.messages}>
        {messages.length === 0 && (
          <div style={styles.emptyState}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>💬</div>
            <div>Waiting for an agent to join...</div>
            <div style={{ fontSize: 12, color: '#555', marginTop: 4 }}>You can send a message and we'll reply shortly.</div>
          </div>
        )}
        {messages.map((msg, i) => {
          const isMe = msg.senderType === userType;
          return (
            <div key={i} style={{ ...styles.bubble, justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
              {!isMe && <div style={styles.avatar}>{msg.senderType === 'admin' ? 'A' : '🤖'}</div>}
              <div style={{ ...styles.msgBox, ...(isMe ? styles.myMsg : styles.theirMsg) }}>
                {!isMe && <div style={styles.sender}>{msg.senderType === 'admin' ? 'Agent' : 'Bot'}</div>}
                <div>{msg.message}</div>
                <div style={styles.time}>{new Date(msg.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={styles.inputRow}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Type a message..."
          style={styles.input}
        />
        <button onClick={sendMessage} disabled={!input.trim()} style={styles.sendBtn}>➤</button>
      </div>

      <div style={styles.footer}>
        {connected ? '🟢 Connected' : '🔴 Connecting...'} · Ticket #{ticketId?.slice(-6)}
      </div>
    </div>
  );
}

const styles = {
  container:  { display: 'flex', flexDirection: 'column', height: '100%', background: '#0d0d0d', borderRadius: 16, overflow: 'hidden', border: '1px solid #1a1a1a' },
  header:     { background: '#111', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1a1a1a' },
  headerInfo: { display: 'flex', alignItems: 'center', gap: 12 },
  agentAvatar:{ width: 38, height: 38, borderRadius: '50%', background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#000' },
  agentName:  { color: '#fff', fontWeight: 600, fontSize: 15 },
  agentStatus:{ color: '#666', fontSize: 12 },
  callBtns:   { display: 'flex', gap: 8 },
  callBtn:    { background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 10, width: 38, height: 38, cursor: 'pointer', fontSize: 16 },
  messages:   { flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 },
  emptyState: { textAlign: 'center', color: '#555', padding: '40px 20px', fontSize: 14 },
  bubble:     { display: 'flex', gap: 8, alignItems: 'flex-end' },
  avatar:     { width: 28, height: 28, borderRadius: '50%', background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: '#ccc', flexShrink: 0 },
  msgBox:     { maxWidth: '75%', padding: '10px 14px', borderRadius: 14, fontSize: 14, lineHeight: 1.5 },
  myMsg:      { background: 'linear-gradient(135deg,#FFD700,#FFA500)', color: '#000', borderBottomRightRadius: 4 },
  theirMsg:   { background: '#1a1a1a', color: '#ddd', borderBottomLeftRadius: 4 },
  sender:     { fontSize: 11, fontWeight: 700, marginBottom: 3, opacity: 0.6 },
  time:       { fontSize: 10, opacity: 0.5, marginTop: 4, textAlign: 'right' },
  inputRow:   { display: 'flex', gap: 8, padding: '12px', borderTop: '1px solid #1a1a1a' },
  input:      { flex: 1, background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 14, outline: 'none' },
  sendBtn:    { background: '#FFD700', border: 'none', borderRadius: 10, width: 40, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 16 },
  footer:     { padding: '6px 16px', color: '#444', fontSize: 11, borderTop: '1px solid #1a1a1a' },
};
