import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import { getTickets } from '../../utils/api';

const STATUS_COLOR = { open: '#f97316', in_progress: '#3b82f6', waiting_for_user: '#a855f7', resolved: '#22c55e', closed: '#555' };
const PRIORITY_COLOR = { low: '#555', medium: '#3b82f6', high: '#f97316', urgent: '#ef4444' };

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [total, setTotal]     = useState(0);
  const [filter, setFilter]   = useState({ status: '', priority: '', raisedBy: '', page: 1 });

  const load = () => {
    const params = { ...filter };
    if (!params.status)   delete params.status;
    if (!params.priority) delete params.priority;
    if (!params.raisedBy) delete params.raisedBy;
    getTickets(params).then(r => { setTickets(r.data.data || []); setTotal(r.data.total || 0); }).catch(() => {});
  };

  useEffect(() => { load(); }, [filter]);

  return (
    <AdminLayout title="Support Tickets">
      {/* Filters */}
      <div style={styles.filters}>
        <select value={filter.status}   onChange={e => setFilter({ ...filter, status: e.target.value, page: 1 })}   style={styles.select}>
          <option value="">All Status</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        <select value={filter.priority} onChange={e => setFilter({ ...filter, priority: e.target.value, page: 1 })} style={styles.select}>
          <option value="">All Priority</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select value={filter.raisedBy} onChange={e => setFilter({ ...filter, raisedBy: e.target.value, page: 1 })} style={styles.select}>
          <option value="">All Sources</option>
          <option value="customer">Customer</option>
          <option value="captain">Captain</option>
          <option value="contact_form">Contact Form</option>
        </select>
        <span style={{ color: '#555', fontSize: 13 }}>Total: {total}</span>
      </div>

      {/* Table */}
      <div style={styles.table}>
        <div style={styles.thead}>
          <span>Ticket ID</span><span>Subject</span><span>From</span><span>Category</span><span>Priority</span><span>Status</span><span>Date</span><span>Action</span>
        </div>
        {tickets.map(t => (
          <div key={t._id} style={styles.row}>
            <span style={{ color: '#FFD700', fontSize: 13 }}>{t.ticketId}</span>
            <span style={{ color: '#ccc' }}>{t.subject}</span>
            <span style={{ color: '#888', fontSize: 13 }}>{t.customer?.name || t.captain?.name || t.contactName || '—'}</span>
            <span style={{ color: '#888', fontSize: 12 }}>{t.category?.replace(/_/g, ' ')}</span>
            <span style={{ color: PRIORITY_COLOR[t.priority], fontSize: 12, fontWeight: 600 }}>{t.priority}</span>
            <span style={{ color: STATUS_COLOR[t.status], fontSize: 12, fontWeight: 600 }}>{t.status?.replace(/_/g, ' ')}</span>
            <span style={{ color: '#555', fontSize: 12 }}>{new Date(t.createdAt).toLocaleDateString()}</span>
            <Link to={`/support/${t._id}`} style={styles.viewBtn}>Reply →</Link>
          </div>
        ))}
        {tickets.length === 0 && <div style={{ color: '#555', padding: '32px', textAlign: 'center' }}>No tickets found</div>}
      </div>
    </AdminLayout>
  );
}

const styles = {
  filters: { display: 'flex', gap: 12, marginBottom: 24, alignItems: 'center', flexWrap: 'wrap' },
  select:  { background: '#111', border: '1px solid #222', color: '#ccc', borderRadius: 8, padding: '8px 14px', fontSize: 13 },
  table:   { background: '#111', borderRadius: 16, overflow: 'hidden', border: '1px solid #1a1a1a' },
  thead:   { display: 'grid', gridTemplateColumns: '120px 1fr 120px 140px 80px 120px 100px 80px', gap: 12, padding: '14px 20px', background: '#1a1a1a', color: '#555', fontSize: 12, fontWeight: 600, textTransform: 'uppercase' },
  row:     { display: 'grid', gridTemplateColumns: '120px 1fr 120px 140px 80px 120px 100px 80px', gap: 12, padding: '14px 20px', borderBottom: '1px solid #1a1a1a', alignItems: 'center' },
  viewBtn: { color: '#FFD700', textDecoration: 'none', fontSize: 13, fontWeight: 600 },
};
