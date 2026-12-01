import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import { getCaptains, approveCaptain, rejectCaptain, suspendCaptain } from '../../utils/api';
import toast from 'react-hot-toast';

const STATUS_COLOR = { pending: '#888', under_review: '#f97316', approved: '#22c55e', rejected: '#ef4444', suspended: '#a855f7' };

export default function Captains() {
  const [captains, setCaptains] = useState([]);
  const [total, setTotal]       = useState(0);
  const [filter, setFilter]     = useState({ status: '', serviceType: '', page: 1 });
  const [modal, setModal]       = useState(null); // { type, captainId }
  const [reason, setReason]     = useState('');

  const load = () => {
    const p = { ...filter };
    if (!p.status) delete p.status;
    if (!p.serviceType) delete p.serviceType;
    getCaptains(p).then(r => { setCaptains(r.data.data || []); setTotal(r.data.total || 0); }).catch(() => {});
  };

  useEffect(() => { load(); }, [filter]);

  const handleApprove = async (id) => {
    await approveCaptain(id);
    toast.success('Captain approved! Email sent.');
    load();
  };

  const handleAction = async () => {
    try {
      if (modal.type === 'reject')  await rejectCaptain(modal.captainId, { reason });
      if (modal.type === 'suspend') await suspendCaptain(modal.captainId, { reason });
      toast.success(`Captain ${modal.type}ed`);
      setModal(null); setReason('');
      load();
    } catch { toast.error('Action failed'); }
  };

  return (
    <AdminLayout title="Captain Management">
      <div style={styles.filters}>
        <select value={filter.status}      onChange={e => setFilter({ ...filter, status: e.target.value, page: 1 })}      style={styles.select}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="suspended">Suspended</option>
        </select>
        <select value={filter.serviceType} onChange={e => setFilter({ ...filter, serviceType: e.target.value, page: 1 })} style={styles.select}>
          <option value="">All Services</option>
          <option value="bike">Bike</option>
          <option value="auto">Auto</option>
          <option value="erickshaw">E-Rickshaw</option>
          <option value="cycle">Cycle</option>
          <option value="cab">Cab</option>
          <option value="mini_truck">Mini Truck</option>
          <option value="tempo">Tempo</option>
          <option value="labour">Labour</option>
        </select>
        <span style={{ color: '#555', fontSize: 13 }}>Total: {total}</span>
      </div>

      <div style={styles.table}>
        <div style={styles.thead}>
          <span>Name</span><span>Phone</span><span>Service</span><span>Status</span><span>City</span><span>Rating</span><span>Joined</span><span>Actions</span>
        </div>
        {captains.map(c => (
          <div key={c._id} style={styles.row}>
            <span><Link to={`/captains/${c._id}`} style={styles.nameLink}>{c.name}</Link></span>
            <span style={{ color: '#888', fontSize: 13 }}>{c.phone}</span>
            <span style={{ color: '#ccc', fontSize: 13 }}>{c.serviceType}</span>
            <span style={{ color: STATUS_COLOR[c.status], fontSize: 12, fontWeight: 600 }}>{c.status?.replace('_', ' ')}</span>
            <span style={{ color: '#888', fontSize: 13 }}>{c.city || '—'}</span>
            <span style={{ color: '#FFD700', fontSize: 13 }}>{c.averageRating ? `${c.averageRating}★` : '—'}</span>
            <span style={{ color: '#555', fontSize: 12 }}>{new Date(c.createdAt).toLocaleDateString()}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {(c.status === 'pending' || c.status === 'under_review') && (
                <button onClick={() => handleApprove(c._id)} style={styles.approveBtn}>✓ Approve</button>
              )}
              {c.status !== 'rejected' && (
                <button onClick={() => setModal({ type: 'reject', captainId: c._id })}  style={styles.rejectBtn}>✕ Reject</button>
              )}
              {c.status === 'approved' && (
                <button onClick={() => setModal({ type: 'suspend', captainId: c._id })} style={styles.suspendBtn}>⏸ Suspend</button>
              )}
            </div>
          </div>
        ))}
        {captains.length === 0 && <div style={{ color: '#555', padding: 32, textAlign: 'center' }}>No captains found</div>}
      </div>

      {/* Reason modal */}
      {modal && (
        <div style={styles.overlay}>
          <div style={styles.modalBox}>
            <h3 style={{ color: '#fff', margin: '0 0 16px' }}>
              {modal.type === 'reject' ? '✕ Reject Captain' : '⏸ Suspend Captain'}
            </h3>
            <textarea placeholder="Reason (required)..." value={reason} onChange={e => setReason(e.target.value)} style={styles.textarea} />
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button onClick={handleAction} disabled={!reason.trim()} style={styles.confirmBtn}>Confirm</button>
              <button onClick={() => { setModal(null); setReason(''); }} style={styles.cancelBtn}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

const styles = {
  filters:    { display: 'flex', gap: 12, marginBottom: 24, alignItems: 'center' },
  select:     { background: '#111', border: '1px solid #222', color: '#ccc', borderRadius: 8, padding: '8px 14px', fontSize: 13 },
  table:      { background: '#111', borderRadius: 16, overflow: 'hidden', border: '1px solid #1a1a1a' },
  thead:      { display: 'grid', gridTemplateColumns: '1fr 120px 100px 110px 90px 70px 100px 1fr', gap: 12, padding: '12px 20px', background: '#1a1a1a', color: '#555', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' },
  row:        { display: 'grid', gridTemplateColumns: '1fr 120px 100px 110px 90px 70px 100px 1fr', gap: 12, padding: '12px 20px', borderBottom: '1px solid #1a1a1a', alignItems: 'center' },
  nameLink:   { color: '#FFD700', textDecoration: 'none', fontWeight: 500 },
  approveBtn: { background: '#14532d', border: '1px solid #22c55e', color: '#22c55e', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 11 },
  rejectBtn:  { background: '#450a0a', border: '1px solid #ef4444', color: '#ef4444', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 11 },
  suspendBtn: { background: '#2e1065', border: '1px solid #a855f7', color: '#a855f7', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 11 },
  overlay:    { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modalBox:   { background: '#111', border: '1px solid #333', borderRadius: 16, padding: 32, width: 420 },
  textarea:   { width: '100%', background: '#1a1a1a', border: '1px solid #333', borderRadius: 8, padding: '10px 14px', color: '#fff', fontSize: 14, height: 100, boxSizing: 'border-box', resize: 'vertical' },
  confirmBtn: { background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', cursor: 'pointer', fontWeight: 700 },
  cancelBtn:  { background: 'none', border: '1px solid #333', color: '#888', borderRadius: 8, padding: '10px 24px', cursor: 'pointer' },
};
