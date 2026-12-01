import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import { getTicketById, replyTicket, resolveTicket } from '../../utils/api';
import toast from 'react-hot-toast';

export default function TicketDetail() {
  const { id } = useParams();
  const [data, setData]     = useState(null);
  const [reply, setReply]   = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => {
    getTicketById(id).then(r => setData(r.data.data)).catch(() => {});
  };

  useEffect(() => { load(); }, [id]);

  const handleReply = async () => {
    if (!reply.trim()) return;
    setLoading(true);
    try {
      await replyTicket(id, { message: reply });
      toast.success('Reply sent! Email delivered via Brevo.');
      setReply('');
      load();
    } catch {
      toast.error('Failed to send reply');
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async () => {
    await resolveTicket(id, { note: 'Resolved by admin' });
    toast.success('Ticket resolved');
    load();
  };

  if (!data) return <AdminLayout title="Ticket"><div style={{ color: '#555' }}>Loading...</div></AdminLayout>;

  const { ticket, messages } = data;

  return (
    <AdminLayout title={`Ticket: ${ticket.ticketId}`}>
      {/* Ticket Info */}
      <div style={styles.infoCard}>
        <div style={styles.infoGrid}>
          <div><div style={styles.infoLabel}>From</div><div style={styles.infoVal}>{ticket.customer?.name || ticket.captain?.name || ticket.contactName}</div></div>
          <div><div style={styles.infoLabel}>Contact</div><div style={styles.infoVal}>{ticket.customer?.email || ticket.captain?.email || ticket.contactEmail || '—'}</div></div>
          <div><div style={styles.infoLabel}>Category</div><div style={styles.infoVal}>{ticket.category?.replace(/_/g, ' ')}</div></div>
          <div><div style={styles.infoLabel}>Priority</div><div style={styles.infoVal}>{ticket.priority}</div></div>
          <div><div style={styles.infoLabel}>Status</div><div style={styles.infoVal}>{ticket.status?.replace(/_/g, ' ')}</div></div>
          <div><div style={styles.infoLabel}>Source</div><div style={styles.infoVal}>{ticket.raisedBy?.replace(/_/g, ' ')}</div></div>
        </div>
        <div style={styles.subject}>{ticket.subject}</div>
        <div style={styles.desc}>{ticket.description}</div>
      </div>

      {/* Chat messages */}
      <div style={styles.chatBox}>
        <div style={styles.chatLabel}>Conversation</div>
        {messages.map(msg => (
          <div key={msg._id} style={{ ...styles.bubble, ...(msg.senderType === 'admin' ? styles.adminBubble : styles.userBubble) }}>
            <div style={styles.bubbleMeta}>{msg.senderType === 'admin' ? '🛡️ Admin' : msg.senderType === 'bot' ? '🤖 Bot' : '👤 User'} · {new Date(msg.createdAt).toLocaleString()}</div>
            <div style={styles.bubbleText}>{msg.message}</div>
          </div>
        ))}
        {messages.length === 0 && <div style={{ color: '#555', padding: 20 }}>No messages yet. Write the first reply below.</div>}
      </div>

      {/* Reply box */}
      {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
        <div style={styles.replyBox}>
          <div style={styles.chatLabel}>Reply (email sent automatically via Brevo — no SIM needed)</div>
          <textarea
            value={reply} onChange={e => setReply(e.target.value)}
            placeholder="Type your reply here..."
            style={styles.replyInput}
          />
          <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
            <button onClick={handleReply} disabled={loading || !reply.trim()} style={styles.sendBtn}>
              {loading ? 'Sending...' : 'Send Reply ✉️'}
            </button>
            <button onClick={handleResolve} style={styles.resolveBtn}>Mark Resolved ✓</button>
          </div>
        </div>
      )}
      {(ticket.status === 'resolved' || ticket.status === 'closed') && (
        <div style={{ color: '#22c55e', padding: '16px', background: '#0f2a1a', borderRadius: 12, fontSize: 14 }}>✅ This ticket is {ticket.status}.</div>
      )}
    </AdminLayout>
  );
}

const styles = {
  infoCard:   { background: '#111', border: '1px solid #1a1a1a', borderRadius: 16, padding: 24, marginBottom: 24 },
  infoGrid:   { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16, marginBottom: 16 },
  infoLabel:  { color: '#555', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 },
  infoVal:    { color: '#ccc', fontSize: 14 },
  subject:    { color: '#fff', fontWeight: 700, fontSize: 18, marginBottom: 8 },
  desc:       { color: '#888', fontSize: 14, lineHeight: 1.6 },
  chatBox:    { background: '#111', border: '1px solid #1a1a1a', borderRadius: 16, padding: 24, marginBottom: 24 },
  chatLabel:  { color: '#555', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 },
  bubble:     { borderRadius: 12, padding: '12px 16px', marginBottom: 12, maxWidth: '80%' },
  adminBubble:{ background: '#1a1200', border: '1px solid #333', marginLeft: 'auto' },
  userBubble: { background: '#1a1a1a', border: '1px solid #222' },
  bubbleMeta: { color: '#555', fontSize: 11, marginBottom: 6 },
  bubbleText: { color: '#ccc', fontSize: 14, lineHeight: 1.6 },
  replyBox:   { background: '#111', border: '1px solid #1a1a1a', borderRadius: 16, padding: 24 },
  replyInput: { width: '100%', background: '#1a1a1a', border: '1px solid #333', borderRadius: 10, padding: '14px 16px', color: '#fff', fontSize: 14, height: 120, resize: 'vertical', boxSizing: 'border-box' },
  sendBtn:    { background: '#FFD700', color: '#000', border: 'none', borderRadius: 10, padding: '11px 24px', fontWeight: 700, cursor: 'pointer' },
  resolveBtn: { background: 'none', border: '1px solid #22c55e', color: '#22c55e', borderRadius: 10, padding: '11px 24px', cursor: 'pointer', fontSize: 14 },
};
