import { useState, useRef, useEffect } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import AdminLayout from '../../components/layout/AdminLayout';
import { getTicketById, replyTicket } from '../../utils/api';
import WebRTCCall, { IncomingCallBanner } from '../../components/shared/AgentCall';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';
const API_URL    = process.env.REACT_APP_API_URL    || 'http://localhost:5000/api';

export default function AgentPanel() {
  const [activeChats, setActiveChats]   = useState([]); // list of ticket IDs with active users
  const [selectedChat, setSelectedChat] = useState(null);
  const [chatData, setChatData]         = useState(null);
  const [messages, setMessages]         = useState([]);
  const [reply, setReply]               = useState('');
  const [incomingCall, setIncomingCall] = useState(null);
  const [activeCall, setActiveCall]     = useState(null);
  const [agentId]  = useState('agent_' + Math.random().toString(36).slice(2));
  const socketRef  = useRef(null);
  const bottomRef  = useRef(null);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL);
    socketRef.current.emit('register_socket', { userId: agentId });
    socketRef.current.emit('join_ticket', 'all_agents');

    // New live chat request (from chatbot escalation or direct)
    socketRef.current.on('new_live_chat_request', ({ ticketId, ticketRef, customerName }) => {
      setActiveChats(prev => {
        if (prev.find(c => c.ticketId === ticketId)) return prev;
        return [...prev, { ticketId, ticketRef, customerName, unread: true }];
      });
    });

    // New message on open ticket
    socketRef.current.on('new_message', (msg) => {
      if (msg.ticketId === selectedChat) {
        setMessages(prev => [...prev, msg]);
      } else {
        setActiveChats(prev => prev.map(c => c.ticketId === msg.ticketId ? { ...c, unread: true } : c));
      }
    });

    // Incoming WebRTC call from customer
    socketRef.current.on('webrtc:incoming_call', (data) => {
      setIncomingCall(data);
    });

    return () => socketRef.current?.disconnect();
  }, [agentId, selectedChat]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const openChat = async (ticketId) => {
    setSelectedChat(ticketId);
    setActiveChats(prev => prev.map(c => c.ticketId === ticketId ? { ...c, unread: false } : c));
    socketRef.current.emit('join_ticket', ticketId);
    socketRef.current.emit('agent_status', { ticketId, online: true });

    const res = await getTicketById(ticketId);
    setChatData(res.data.data);
    setMessages(res.data.data.messages || []);
  };

  const sendReply = async () => {
    if (!reply.trim() || !selectedChat) return;
    const text = reply.trim();
    setReply('');

    socketRef.current.emit('chat_message', {
      ticketId: selectedChat, message: text, senderType: 'admin', senderId: agentId,
    });

    try {
      await replyTicket(selectedChat, { message: text });
    } catch {}
  };

  const startCall = (type, customerId) => {
    setActiveCall({ type, receiverId: customerId, receiverName: chatData?.ticket?.customer?.name || 'Customer' });
  };

  return (
    <AdminLayout title="Live Agent Panel">
      {/* Incoming call */}
      {incomingCall && !activeCall && (
        <IncomingCallBanner
          callerName={incomingCall.callerName}
          callType={incomingCall.callType}
          onAccept={() => {
            socketRef.current.emit('webrtc:call_accepted', { callId: incomingCall.callId, callerId: incomingCall.callerId });
            setActiveCall({ type: incomingCall.callType, receiverId: incomingCall.callerId, receiverName: incomingCall.callerName, callId: incomingCall.callId, incoming: true });
            setIncomingCall(null);
          }}
          onReject={() => {
            socketRef.current.emit('webrtc:call_rejected', { callId: incomingCall.callId, callerId: incomingCall.callerId, reason: 'Agent busy' });
            setIncomingCall(null);
          }}
        />
      )}

      {/* Active call */}
      {activeCall && (
        <WebRTCCall
          callerId={agentId}
          callerName="Support Agent"
          callerType="agent"
          receiverId={activeCall.receiverId}
          receiverName={activeCall.receiverName}
          callType={activeCall.type}
          onClose={() => setActiveCall(null)}
        />
      )}

      <div style={styles.shell}>
        {/* Chat list sidebar */}
        <div style={styles.chatList}>
          <div style={styles.chatListTitle}>Active Chats ({activeChats.length})</div>
          {activeChats.length === 0 && (
            <div style={styles.noChats}>No active chats.<br />New requests appear here automatically.</div>
          )}
          {activeChats.map(c => (
            <div key={c.ticketId} onClick={() => openChat(c.ticketId)} style={{ ...styles.chatItem, ...(selectedChat === c.ticketId ? styles.chatActive : {}) }}>
              <div style={styles.chatAvatar}>{c.customerName?.[0] || '?'}</div>
              <div style={{ flex: 1 }}>
                <div style={styles.chatName}>{c.customerName || 'Customer'}</div>
                <div style={styles.chatRef}>#{c.ticketRef}</div>
              </div>
              {c.unread && <div style={styles.unreadDot} />}
            </div>
          ))}
        </div>

        {/* Chat window */}
        <div style={styles.chatWindow}>
          {!selectedChat ? (
            <div style={styles.placeholder}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>💬</div>
              <div style={{ color: '#555', fontSize: 16 }}>Select a chat to start replying</div>
              <div style={{ color: '#444', fontSize: 13, marginTop: 8 }}>New live chat requests appear in the left panel</div>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div style={styles.chatHeader}>
                <div>
                  <div style={styles.chatHeaderName}>{chatData?.ticket?.customer?.name || chatData?.ticket?.contactName || 'Customer'}</div>
                  <div style={styles.chatHeaderMeta}>{chatData?.ticket?.ticketId} · {chatData?.ticket?.subject}</div>
                </div>
                <div style={styles.callButtons}>
                  <button onClick={() => startCall('voice', chatData?.ticket?.customer?._id)} style={styles.callBtn} title="Voice call">📞 Call</button>
                  <button onClick={() => startCall('video', chatData?.ticket?.customer?._id)} style={styles.callBtn} title="Video call">🎥 Video</button>
                </div>
              </div>

              {/* Messages */}
              <div style={styles.messages}>
                {messages.map((msg, i) => {
                  const isAgent = msg.senderType === 'admin';
                  return (
                    <div key={i} style={{ ...styles.bubble, justifyContent: isAgent ? 'flex-end' : 'flex-start' }}>
                      <div style={{ ...styles.msgBox, ...(isAgent ? styles.agentMsg : styles.customerMsg) }}>
                        <div style={styles.msgSender}>{isAgent ? '🛡️ You (Agent)' : msg.senderType === 'bot' ? '🤖 AI Bot' : '👤 Customer'}</div>
                        <div style={{ fontSize: 14 }}>{msg.message}</div>
                        <div style={styles.msgTime}>{new Date(msg.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {/* Reply input */}
              <div style={styles.replyRow}>
                <textarea
                  value={reply}
                  onChange={e => setReply(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendReply())}
                  placeholder="Type reply... (Enter to send, Shift+Enter for new line)"
                  style={styles.replyInput}
                />
                <button onClick={sendReply} disabled={!reply.trim()} style={styles.sendBtn}>Send ➤</button>
              </div>
              <div style={styles.replyNote}>💌 Email is also sent to customer via Brevo automatically</div>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

const styles = {
  shell:          { display: 'flex', height: 'calc(100vh - 140px)', gap: 0, background: '#0d0d0d', borderRadius: 16, overflow: 'hidden', border: '1px solid #1a1a1a' },
  chatList:       { width: 260, background: '#111', borderRight: '1px solid #1a1a1a', display: 'flex', flexDirection: 'column' },
  chatListTitle:  { color: '#FFD700', fontWeight: 700, fontSize: 13, padding: '16px 20px', borderBottom: '1px solid #1a1a1a', textTransform: 'uppercase', letterSpacing: '0.06em' },
  noChats:        { color: '#444', fontSize: 13, padding: 20, lineHeight: 1.6 },
  chatItem:       { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', cursor: 'pointer', borderBottom: '1px solid #1a1a1a' },
  chatActive:     { background: '#1a1200' },
  chatAvatar:     { width: 36, height: 36, borderRadius: '50%', background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#000', fontSize: 15, flexShrink: 0 },
  chatName:       { color: '#ccc', fontWeight: 600, fontSize: 14 },
  chatRef:        { color: '#555', fontSize: 11 },
  unreadDot:      { width: 8, height: 8, borderRadius: '50%', background: '#FFD700' },
  chatWindow:     { flex: 1, display: 'flex', flexDirection: 'column' },
  placeholder:    { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' },
  chatHeader:     { padding: '16px 24px', background: '#111', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  chatHeaderName: { color: '#fff', fontWeight: 700, fontSize: 16 },
  chatHeaderMeta: { color: '#666', fontSize: 12, marginTop: 2 },
  callButtons:    { display: 'flex', gap: 8 },
  callBtn:        { background: '#1a1a1a', border: '1px solid #333', color: '#ccc', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 13 },
  messages:       { flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 12 },
  bubble:         { display: 'flex' },
  msgBox:         { maxWidth: '70%', padding: '10px 16px', borderRadius: 14, fontSize: 14, lineHeight: 1.5 },
  agentMsg:       { background: '#1a1200', border: '1px solid #333', borderBottomRightRadius: 4 },
  customerMsg:    { background: '#1a1a1a', borderBottomLeftRadius: 4 },
  msgSender:      { fontSize: 11, color: '#666', marginBottom: 4, fontWeight: 600 },
  msgTime:        { fontSize: 10, color: '#555', marginTop: 6, textAlign: 'right' },
  replyRow:       { display: 'flex', gap: 10, padding: '12px 16px', borderTop: '1px solid #1a1a1a', alignItems: 'flex-end' },
  replyInput:     { flex: 1, background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 14, resize: 'none', minHeight: 44, maxHeight: 120, outline: 'none' },
  sendBtn:        { background: '#FFD700', color: '#000', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' },
  replyNote:      { color: '#444', fontSize: 11, padding: '4px 16px 10px', textAlign: 'right' },
};
