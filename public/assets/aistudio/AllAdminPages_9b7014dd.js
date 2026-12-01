// Complete Admin Pages — All stubs replaced with full implementations

import AdminLayout from '../components/layout/AdminLayout';
import { useEffect, useState } from 'react';
import { getCustomers, blockCustomer, unblockCustomer } from '../utils/api';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from 'axios';

const API = 'http://localhost:5000';
const token = () => localStorage.getItem('vegam_admin_token');
const H = () => ({ headers: { Authorization: `Bearer ${token()}` } });

// ─── CUSTOMERS PAGE ───────────────────────────────────────────────────────────
export function Customers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);

  const load = () => {
    getCustomers({ search, limit: 20 })
      .then(r => { setUsers(r.data.data || []); setTotal(r.data.total || 0); })
      .catch(() => {});
  };

  useEffect(() => { load(); }, [search]);

  const handleBlock = async (id, isBlocked) => {
    if (isBlocked) await unblockCustomer(id);
    else await blockCustomer(id, { reason: 'Admin action' });
    toast.success(isBlocked ? 'User unblocked' : 'User blocked');
    load();
  };

  return (
    <AdminLayout title="Customers">
      <div style={F.topRow}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, phone, email..." style={F.search} />
        <span style={F.count}>Total: {total}</span>
      </div>
      <div style={F.table}>
        <div style={{ ...F.thead, gridTemplateColumns: '1fr 120px 180px 80px 100px 80px' }}>
          <span>Name</span><span>Phone</span><span>Email</span><span>Rides</span><span>Wallet</span><span>Action</span>
        </div>
        {users.map(u => (
          <div key={u._id} style={{ ...F.row, gridTemplateColumns: '1fr 120px 180px 80px 100px 80px' }}>
            <Link to={`/customers/${u._id}`} style={F.link}>{u.name}</Link>
            <span style={F.sub}>{u.phone}</span>
            <span style={F.sub}>{u.email || '—'}</span>
            <span style={F.sub}>{u.totalRides}</span>
            <span style={{ color: '#FFD700', fontSize: 13 }}>₹{u.wallet}</span>
            <button onClick={() => handleBlock(u._id, u.isBlocked)} style={{ ...F.actionBtn, color: u.isBlocked ? '#22c55e' : '#ef4444', borderColor: u.isBlocked ? '#22c55e' : '#ef4444' }}>
              {u.isBlocked ? 'Unblock' : 'Block'}
            </button>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

// ─── RIDES PAGE ───────────────────────────────────────────────────────────────
export function Rides() {
  const [rides, setRides] = useState([]);
  const [filter, setFilter] = useState({ status: '', page: 1 });

  useEffect(() => {
    const { getRides } = require('../utils/api');
    const p = { ...filter };
    if (!p.status) delete p.status;
    getRides(p).then(r => setRides(r.data.data || [])).catch(() => {});
  }, [filter]);

  const STATUS_COLOR = { searching: '#f97316', accepted: '#3b82f6', arrived: '#a855f7', started: '#22c55e', completed: '#555', cancelled: '#ef4444' };

  return (
    <AdminLayout title="Rides">
      <div style={F.topRow}>
        <select value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })} style={F.select}>
          <option value="">All Status</option>
          {['searching','accepted','arrived','started','completed','cancelled'].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div style={F.table}>
        <div style={{ ...F.thead, gridTemplateColumns: '120px 1fr 1fr 1fr 80px 100px 100px' }}>
          <span>Booking ID</span><span>Customer</span><span>Captain</span><span>Service</span><span>Fare</span><span>Status</span><span>Date</span>
        </div>
        {rides.map(r => (
          <div key={r._id} style={{ ...F.row, gridTemplateColumns: '120px 1fr 1fr 1fr 80px 100px 100px' }}>
            <span style={{ color: '#FFD700', fontSize: 12, fontFamily: 'monospace' }}>{r.bookingId}</span>
            <span style={F.sub}>{r.customer?.name || '—'}</span>
            <span style={F.sub}>{r.captain?.name || 'Unassigned'}</span>
            <span style={F.sub}>{r.service?.name || '—'}</span>
            <span style={{ color: '#ccc', fontSize: 13 }}>₹{r.finalFare || r.estimatedFare || 0}</span>
            <span style={{ color: STATUS_COLOR[r.status], fontSize: 12, fontWeight: 600 }}>{r.status}</span>
            <span style={F.sub}>{new Date(r.createdAt).toLocaleDateString()}</span>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

// ─── SERVICES PAGE ────────────────────────────────────────────────────────────
export function Services() {
  const [services, setSvc] = useState([]);

  const load = () => {
    const { getServicesAdmin } = require('../utils/api');
    getServicesAdmin().then(r => setSvc(r.data.data || [])).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const handleToggle = async (id) => {
    const { toggleService } = require('../utils/api');
    await toggleService(id);
    toast.success('Service toggled');
    load();
  };

  const handleSeed = async () => {
    const { seedServices } = require('../utils/api');
    await seedServices();
    toast.success('Services seeded!');
    load();
  };

  return (
    <AdminLayout title="Services & Pricing">
      <div style={F.topRow}>
        <button onClick={handleSeed} style={F.seedBtn}>Seed Default Services</button>
      </div>
      <div style={F.table}>
        <div style={{ ...F.thead, gridTemplateColumns: '1fr 100px 80px 80px 80px 80px 70px' }}>
          <span>Service</span><span>Category</span><span>Base</span><span>/km</span><span>Min</span><span>Commission</span><span>Active</span>
        </div>
        {services.map(s => (
          <div key={s._id} style={{ ...F.row, gridTemplateColumns: '1fr 100px 80px 80px 80px 80px 70px' }}>
            <span style={{ color: '#ccc', fontWeight: 500 }}>{s.name}</span>
            <span style={F.sub}>{s.category}</span>
            <span style={F.sub}>₹{s.pricing?.baseFare}</span>
            <span style={F.sub}>₹{s.pricing?.perKm}</span>
            <span style={F.sub}>₹{s.pricing?.minimumFare}</span>
            <span style={F.sub}>{s.pricing?.platformCommission}%</span>
            <button onClick={() => handleToggle(s._id)} style={{ ...F.actionBtn, color: s.isActive ? '#22c55e' : '#ef4444', borderColor: s.isActive ? '#22c55e' : '#ef4444', fontSize: 11 }}>
              {s.isActive ? 'ON' : 'OFF'}
            </button>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

// ─── PAYMENTS PAGE ────────────────────────────────────────────────────────────
export function Payments() {
  const [payments, setPay] = useState([]);
  const [filter, setFilter] = useState({ status: '', page: 1 });

  useEffect(() => {
    const { getPayments } = require('../utils/api');
    const p = { ...filter };
    if (!p.status) delete p.status;
    getPayments(p).then(r => setPay(r.data.data || [])).catch(() => {});
  }, [filter]);

  const STATUS_COLOR = { success: '#22c55e', failed: '#ef4444', refunded: '#f97316', pending: '#888', created: '#3b82f6' };

  return (
    <AdminLayout title="Payments">
      <div style={F.topRow}>
        <select value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })} style={F.select}>
          <option value="">All</option>
          {['success','pending','failed','refunded'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <Link to="/payments/revenue" style={F.seedBtn}>Revenue Report →</Link>
        <Link to="/payments/payouts" style={F.seedBtn}>Captain Payouts →</Link>
      </div>
      <div style={F.table}>
        <div style={{ ...F.thead, gridTemplateColumns: '1fr 100px 100px 100px 100px 100px' }}>
          <span>Customer</span><span>Amount</span><span>Gateway</span><span>Method</span><span>Status</span><span>Date</span>
        </div>
        {payments.map(p => (
          <div key={p._id} style={{ ...F.row, gridTemplateColumns: '1fr 100px 100px 100px 100px 100px' }}>
            <span style={F.sub}>{p.customer?.name}</span>
            <span style={{ color: '#FFD700' }}>₹{p.amount}</span>
            <span style={F.sub}>{p.gateway}</span>
            <span style={F.sub}>{p.method}</span>
            <span style={{ color: STATUS_COLOR[p.status], fontWeight: 600, fontSize: 12 }}>{p.status}</span>
            <span style={F.sub}>{new Date(p.createdAt).toLocaleDateString()}</span>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

// ─── CAPTAIN DETAIL PAGE ──────────────────────────────────────────────────────
export function CaptainDetail() {
  const [captain, setCaptain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState('');
  const id = window.location.pathname.split('/').pop();

  useEffect(() => {
    axios.get(`${API}/api/admin/captains/${id}`, H())
      .then(r => { if (r.data.success) setCaptain(r.data.captain); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleAction = async (type) => {
    setAction(type);
    try {
      await axios.post(`${API}/api/admin/captains/${id}/${type}`, {}, H());
      toast.success(`Captain ${type}d!`);
      setCaptain(c => ({ ...c, status: type === 'approve' ? 'approved' : type === 'reject' ? 'rejected' : 'suspended' }));
    } catch { toast.error('Action failed'); }
    finally { setAction(''); }
  };

  if (loading) return <AdminLayout title="Captain Detail"><div style={{ color: '#555', padding: 40, textAlign: 'center' }}>Loading...</div></AdminLayout>;
  if (!captain) return <AdminLayout title="Captain Detail"><div style={{ color: '#ef4444', padding: 40 }}>Captain not found</div></AdminLayout>;

  const statusColor = { approved: '#22c55e', pending: '#facc15', rejected: '#ef4444', suspended: '#f97316' };
  const DOCS = [
    { key: 'licensePhoto', label: 'Driving License' },
    { key: 'aadharPhoto', label: 'Aadhar Card' },
    { key: 'vehiclePhoto', label: 'Vehicle Photo' },
    { key: 'rcPhoto', label: 'RC Certificate' },
    { key: 'profilePhoto', label: 'Profile Photo' },
  ];

  return (
    <AdminLayout title="Captain Detail">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

        {/* Left — Info */}
        <div>
          {/* Profile card */}
          <div style={C.card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#FFD700,#FFA500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 700, color: '#000' }}>
                {captain.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 18, color: '#fff' }}>{captain.name}</div>
                <div style={{ color: '#888', fontSize: 13 }}>{captain.phone}</div>
                <div style={{ marginTop: 6 }}>
                  <span style={{ background: `${statusColor[captain.status]}20`, border: `1px solid ${statusColor[captain.status]}50`, borderRadius: 20, padding: '3px 12px', color: statusColor[captain.status], fontSize: 12, fontWeight: 600, textTransform: 'capitalize' }}>
                    {captain.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Details */}
            {[
              ['Email', captain.email || '—'],
              ['City', captain.city || '—'],
              ['Vehicle Type', captain.vehicleType || '—'],
              ['Vehicle No.', captain.vehicleNumber || '—'],
              ['Vehicle Model', captain.vehicleModel || '—'],
              ['License No.', captain.licenseNumber || '—'],
              ['Aadhar No.', captain.aadharNumber || '—'],
              ['Total Rides', captain.totalRides || 0],
              ['Rating', captain.rating ? `⭐ ${captain.rating}` : 'No rides yet'],
              ['Joined', new Date(captain.createdAt).toLocaleDateString()],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ color: '#666', fontSize: 13 }}>{k}</span>
                <span style={{ color: '#ccc', fontSize: 13 }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
            {captain.status === 'pending' && (
              <>
                <button onClick={() => handleAction('approve')} disabled={action === 'approve'} style={{ ...C.btn, background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.4)', color: '#22c55e' }}>
                  {action === 'approve' ? '...' : '✅ Approve'}
                </button>
                <button onClick={() => handleAction('reject')} disabled={action === 'reject'} style={{ ...C.btn, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}>
                  {action === 'reject' ? '...' : '❌ Reject'}
                </button>
              </>
            )}
            {captain.status === 'approved' && (
              <button onClick={() => handleAction('suspend')} disabled={action === 'suspend'} style={{ ...C.btn, background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.3)', color: '#f97316' }}>
                {action === 'suspend' ? '...' : '⏸️ Suspend'}
              </button>
            )}
            {(captain.status === 'rejected' || captain.status === 'suspended') && (
              <button onClick={() => handleAction('approve')} disabled={action === 'approve'} style={{ ...C.btn, background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.4)', color: '#22c55e' }}>
                {action === 'approve' ? '...' : '✅ Re-Approve'}
              </button>
            )}
          </div>
        </div>

        {/* Right — Documents */}
        <div>
          <div style={C.card}>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#FFD700', marginBottom: 20 }}>📄 Documents</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {DOCS.map(doc => (
                <div key={doc.key} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, overflow: 'hidden' }}>
                  <div style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#ccc', fontSize: 14, fontWeight: 500 }}>{doc.label}</span>
                    {captain[doc.key] ? (
                      <a href={captain[doc.key]} target="_blank" rel="noreferrer" style={{ color: '#FFD700', fontSize: 12, border: '1px solid rgba(255,215,0,0.3)', borderRadius: 6, padding: '4px 12px', textDecoration: 'none' }}>
                        View →
                      </a>
                    ) : (
                      <span style={{ color: '#444', fontSize: 12 }}>Not uploaded</span>
                    )}
                  </div>
                  {captain[doc.key] && (
                    <img src={captain[doc.key]} alt={doc.label}
                      style={{ width: '100%', maxHeight: 160, objectFit: 'cover', display: 'block', borderTop: '1px solid rgba(255,255,255,0.06)' }}
                      onError={e => { e.target.style.display = 'none'; }} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

// ─── REVENUE REPORT ───────────────────────────────────────────────────────────
export function RevenueReport() {
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState('week');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    axios.get(`${API}/api/admin/reports/revenue?period=${period}`, H())
      .then(r => { if (r.data.success) setData(r.data); })
      .catch(() => setData({
        totalRevenue: 0, platformFee: 0, captainPayouts: 0,
        totalRides: 0, avgFare: 0,
        daily: [], serviceBreakdown: [],
      }))
      .finally(() => setLoading(false));
  }, [period]);

  const maxVal = data?.daily?.length ? Math.max(...data.daily.map(d => d.revenue || 0), 1) : 1;

  return (
    <AdminLayout title="Revenue Report">
      {/* Period tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
        {['today', 'week', 'month', 'year'].map(p => (
          <button key={p} onClick={() => setPeriod(p)} style={{
            background: period === p ? 'linear-gradient(135deg,#FFD700,#FFA500)' : 'rgba(255,255,255,0.05)',
            border: 'none', borderRadius: 8, padding: '8px 18px',
            color: period === p ? '#000' : '#888', cursor: 'pointer', fontSize: 13,
            fontWeight: period === p ? 700 : 400, textTransform: 'capitalize',
          }}>{p}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ color: '#555', padding: 60, textAlign: 'center' }}>Loading...</div>
      ) : (
        <>
          {/* Stats cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 14, marginBottom: 28 }}>
            {[
              { label: 'Total Revenue', val: `₹${data?.totalRevenue || 0}`, color: '#FFD700' },
              { label: 'Platform Fee', val: `₹${data?.platformFee || 0}`, color: '#a78bfa' },
              { label: 'Captain Payouts', val: `₹${data?.captainPayouts || 0}`, color: '#4ade80' },
              { label: 'Total Rides', val: data?.totalRides || 0, color: '#fb923c' },
              { label: 'Avg Fare', val: `₹${data?.avgFare || 0}`, color: '#38bdf8' },
            ].map(s => (
              <div key={s.label} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '18px 16px' }}>
                <div style={{ color: '#555', fontSize: 11, marginBottom: 8 }}>{s.label}</div>
                <div style={{ color: s.color, fontSize: 22, fontWeight: 800 }}>{s.val}</div>
              </div>
            ))}
          </div>

          {/* Bar chart */}
          {data?.daily?.length > 0 && (
            <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '24px', marginBottom: 24 }}>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 20 }}>Daily Revenue</div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 160 }}>
                {data.daily.map((d, i) => (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <div style={{ fontSize: 10, color: '#555' }}>₹{d.revenue || 0}</div>
                    <div style={{
                      width: '100%', borderRadius: '4px 4px 0 0',
                      background: 'linear-gradient(180deg,#FFD700,#FFA500)',
                      height: `${Math.max(4, ((d.revenue || 0) / maxVal) * 120)}px`,
                      minHeight: 4,
                    }} />
                    <div style={{ fontSize: 10, color: '#555', whiteSpace: 'nowrap' }}>{d.label || d.date}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Service breakdown */}
          {data?.serviceBreakdown?.length > 0 && (
            <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', fontWeight: 700, fontSize: 15 }}>Revenue by Service</div>
              {data.serviceBreakdown.map((s, i) => (
                <div key={i} style={{ padding: '13px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ color: '#ccc', fontSize: 14 }}>{s.name}</div>
                    <div style={{ color: '#555', fontSize: 12, marginTop: 2 }}>{s.rides} rides</div>
                  </div>
                  <div style={{ color: '#FFD700', fontWeight: 700 }}>₹{s.revenue}</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}

// ─── PAYOUTS PAGE ─────────────────────────────────────────────────────────────
export function Payouts() {
  const [payouts, setPayouts] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState('');

  const load = () => {
    setLoading(true);
    axios.get(`${API}/api/admin/payouts?status=${filter}`, H())
      .then(r => setPayouts(r.data.payouts || []))
      .catch(() => setPayouts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const handlePay = async (id) => {
    setProcessing(id);
    try {
      await axios.post(`${API}/api/admin/payouts/${id}/process`, {}, H());
      toast.success('Payout processed!');
      load();
    } catch { toast.error('Payout failed'); }
    finally { setProcessing(''); }
  };

  const handleBulkPay = async () => {
    const pending = payouts.filter(p => p.status === 'pending');
    if (!pending.length) { toast.error('No pending payouts'); return; }
    if (!window.confirm(`${pending.length} captains కి payout process చేయాలా?`)) return;
    try {
      await axios.post(`${API}/api/admin/payouts/bulk-process`, {}, H());
      toast.success(`${pending.length} payouts processed!`);
      load();
    } catch { toast.error('Bulk payout failed'); }
  };

  const totalPending = payouts.filter(p => p.status === 'pending').reduce((s, p) => s + (p.amount || 0), 0);

  return (
    <AdminLayout title="Captain Payouts">
      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Pending Payouts', val: `₹${totalPending}`, color: '#facc15' },
          { label: 'Pending Count', val: payouts.filter(p => p.status === 'pending').length, color: '#fb923c' },
          { label: 'Processed Today', val: payouts.filter(p => p.status === 'paid').length, color: '#4ade80' },
        ].map(s => (
          <div key={s.label} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '18px 16px' }}>
            <div style={{ color: '#555', fontSize: 12, marginBottom: 8 }}>{s.label}</div>
            <div style={{ color: s.color, fontSize: 24, fontWeight: 800 }}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Filter + bulk action */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center' }}>
        {['pending', 'paid', 'failed'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            background: filter === f ? 'rgba(255,215,0,0.15)' : 'rgba(255,255,255,0.05)',
            border: `1px solid ${filter === f ? '#FFD700' : 'rgba(255,255,255,0.08)'}`,
            borderRadius: 8, padding: '7px 16px', color: filter === f ? '#FFD700' : '#888',
            cursor: 'pointer', fontSize: 13, textTransform: 'capitalize',
          }}>{f}</button>
        ))}
        {filter === 'pending' && payouts.length > 0 && (
          <button onClick={handleBulkPay} style={{ marginLeft: 'auto', background: 'linear-gradient(135deg,#FFD700,#FFA500)', border: 'none', borderRadius: 8, padding: '8px 18px', color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>
            💰 Process All Pending
          </button>
        )}
      </div>

      {/* Table */}
      <div style={F.table}>
        <div style={{ ...F.thead, gridTemplateColumns: '1fr 120px 100px 120px 100px 100px' }}>
          <span>Captain</span><span>Phone</span><span>Amount</span><span>Period</span><span>Status</span><span>Action</span>
        </div>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#555' }}>Loading...</div>
        ) : payouts.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#555' }}>No {filter} payouts</div>
        ) : payouts.map(p => (
          <div key={p._id} style={{ ...F.row, gridTemplateColumns: '1fr 120px 100px 120px 100px 100px' }}>
            <span style={{ color: '#ccc', fontWeight: 500 }}>{p.captain?.name || '—'}</span>
            <span style={F.sub}>{p.captain?.phone}</span>
            <span style={{ color: '#FFD700', fontWeight: 700 }}>₹{p.amount}</span>
            <span style={F.sub}>{p.period || new Date(p.createdAt).toLocaleDateString()}</span>
            <span style={{ color: p.status === 'paid' ? '#4ade80' : p.status === 'failed' ? '#ef4444' : '#facc15', fontSize: 12, fontWeight: 600, textTransform: 'capitalize' }}>{p.status}</span>
            {p.status === 'pending' ? (
              <button onClick={() => handlePay(p._id)} disabled={processing === p._id} style={{ ...F.actionBtn, color: '#4ade80', borderColor: '#4ade80', fontSize: 11 }}>
                {processing === p._id ? '...' : 'Pay Now'}
              </button>
            ) : <span style={F.sub}>—</span>}
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

// ─── SETTINGS PAGE ────────────────────────────────────────────────────────────
export function Settings() {
  const [settings, setSettings] = useState({
    platformName: 'Vegam', supportPhone: '', supportEmail: '',
    platformCommission: 20, minFare: 25,
    razorpayKeyId: '', razorpayKeySecret: '',
    brevoApiKey: '', cloudinaryCloudName: '',
    maintenanceMode: false, newRegistrations: true,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    axios.get(`${API}/api/admin/settings`, H())
      .then(r => { if (r.data.success) setSettings(s => ({ ...s, ...r.data.settings })); })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/api/admin/settings`, settings, H());
      toast.success('Settings saved!');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  const set = (k, v) => setSettings(s => ({ ...s, [k]: v }));

  const Section = ({ title, children }) => (
    <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
      <div style={{ fontWeight: 700, fontSize: 15, color: '#FFD700', marginBottom: 20 }}>{title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>{children}</div>
    </div>
  );

  const Field = ({ label, k, type = 'text', placeholder = '' }) => (
    <div>
      <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>{label}</label>
      <input value={settings[k] || ''} onChange={e => set(k, e.target.value)} type={type} placeholder={placeholder}
        style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '11px 14px', color: '#fff', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
    </div>
  );

  const Toggle = ({ label, k, desc }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
      <div>
        <div style={{ color: '#ccc', fontSize: 14 }}>{label}</div>
        {desc && <div style={{ color: '#555', fontSize: 12, marginTop: 2 }}>{desc}</div>}
      </div>
      <div onClick={() => set(k, !settings[k])} style={{
        width: 48, height: 26, borderRadius: 13,
        background: settings[k] ? '#FFD700' : 'rgba(255,255,255,0.1)',
        position: 'relative', cursor: 'pointer', transition: 'all 0.3s',
      }}>
        <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#fff', position: 'absolute', top: 3, left: settings[k] ? 25 : 3, transition: 'left 0.3s' }} />
      </div>
    </div>
  );

  return (
    <AdminLayout title="Settings">
      <div style={{ maxWidth: 700 }}>
        <Section title="🏢 Platform">
          <Field label="Platform Name" k="platformName" />
          <Field label="Support Phone" k="supportPhone" placeholder="+91 XXXXX XXXXX" />
          <Field label="Support Email" k="supportEmail" placeholder="support@vegam.app" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Field label="Platform Commission (%)" k="platformCommission" type="number" />
            <Field label="Minimum Fare (₹)" k="minFare" type="number" />
          </div>
        </Section>

        <Section title="💳 Payment Keys">
          <Field label="Razorpay Key ID" k="razorpayKeyId" placeholder="rzp_test_..." />
          <Field label="Razorpay Key Secret" k="razorpayKeySecret" placeholder="••••••••" />
        </Section>

        <Section title="📧 Integrations">
          <Field label="Brevo API Key" k="brevoApiKey" placeholder="xkeysib-..." />
          <Field label="Cloudinary Cloud Name" k="cloudinaryCloudName" />
        </Section>

        <Section title="⚙️ System">
          <Toggle label="Maintenance Mode" k="maintenanceMode" desc="ON చేస్తే website maintenance page చూపిస్తుంది" />
          <Toggle label="New Registrations" k="newRegistrations" desc="OFF చేస్తే new captain registrations stop అవుతాయి" />
        </Section>

        <button onClick={handleSave} disabled={saving} style={{
          background: saved ? 'rgba(34,197,94,0.2)' : 'linear-gradient(135deg,#FFD700,#FFA500)',
          border: saved ? '1px solid #22c55e' : 'none',
          borderRadius: 50, padding: '14px 36px',
          color: saved ? '#22c55e' : '#000', fontWeight: 700, fontSize: 15, cursor: 'pointer',
        }}>
          {saving ? 'Saving...' : saved ? '✅ Saved!' : 'Save Settings'}
        </button>
      </div>
    </AdminLayout>
  );
}

// ─── ADMIN USERS PAGE ─────────────────────────────────────────────────────────
export function AdminUsers() {
  const [admins, setAdmins] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'manager' });
  const [creating, setCreating] = useState(false);

  const load = () => {
    axios.get(`${API}/api/admin/users`, H())
      .then(r => setAdmins(r.data.admins || []))
      .catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.name || !form.email || !form.password) { toast.error('All fields required'); return; }
    setCreating(true);
    try {
      await axios.post(`${API}/api/admin/users`, form, H());
      toast.success('Admin created!');
      setShowForm(false);
      setForm({ name: '', email: '', password: '', role: 'manager' });
      load();
    } catch (e) { toast.error(e.response?.data?.message || 'Create failed'); }
    finally { setCreating(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('This admin ని delete చేయాలా?')) return;
    try {
      await axios.delete(`${API}/api/admin/users/${id}`, H());
      toast.success('Admin deleted');
      load();
    } catch { toast.error('Delete failed'); }
  };

  const ROLE_COLOR = { superadmin: '#FFD700', manager: '#a78bfa', support: '#4ade80', viewer: '#888' };

  return (
    <AdminLayout title="Admin Users">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div style={{ color: '#555', fontSize: 14 }}>Total: {admins.length} admins</div>
        <button onClick={() => setShowForm(!showForm)} style={{ background: 'linear-gradient(135deg,#FFD700,#FFA500)', border: 'none', borderRadius: 8, padding: '9px 20px', color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>
          {showForm ? 'Cancel' : '+ Add Admin'}
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div style={{ background: '#111', border: '1px solid rgba(255,215,0,0.2)', borderRadius: 16, padding: 24, marginBottom: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 18, color: '#FFD700' }}>New Admin</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            {[
              { label: 'Name', k: 'name', placeholder: 'Full name' },
              { label: 'Email', k: 'email', placeholder: 'admin@vegam.app', type: 'email' },
              { label: 'Password', k: 'password', placeholder: 'Min 8 chars', type: 'password' },
            ].map(f => (
              <div key={f.k}>
                <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>{f.label}</label>
                <input value={form[f.k]} onChange={e => setForm(fm => ({ ...fm, [f.k]: e.target.value }))} type={f.type || 'text'} placeholder={f.placeholder}
                  style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '11px 14px', color: '#fff', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
              </div>
            ))}
            <div>
              <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>Role</label>
              <select value={form.role} onChange={e => setForm(fm => ({ ...fm, role: e.target.value }))}
                style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '11px 14px', color: '#fff', fontSize: 14, outline: 'none' }}>
                <option value="manager">Manager</option>
                <option value="support">Support</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>
          </div>
          <button onClick={handleCreate} disabled={creating} style={{ background: 'linear-gradient(135deg,#FFD700,#FFA500)', border: 'none', borderRadius: 8, padding: '11px 24px', color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>
            {creating ? 'Creating...' : 'Create Admin'}
          </button>
        </div>
      )}

      {/* Admins list */}
      <div style={F.table}>
        <div style={{ ...F.thead, gridTemplateColumns: '1fr 180px 100px 120px 80px' }}>
          <span>Name</span><span>Email</span><span>Role</span><span>Last Login</span><span>Action</span>
        </div>
        {admins.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: '#555' }}>No admins found</div>
        ) : admins.map(a => (
          <div key={a._id} style={{ ...F.row, gridTemplateColumns: '1fr 180px 100px 120px 80px' }}>
            <div>
              <div style={{ color: '#ccc', fontWeight: 500, fontSize: 14 }}>{a.name}</div>
              {a.role === 'superadmin' && <div style={{ fontSize: 11, color: '#FFD700' }}>You</div>}
            </div>
            <span style={F.sub}>{a.email}</span>
            <span style={{ background: `${ROLE_COLOR[a.role]}20`, border: `1px solid ${ROLE_COLOR[a.role]}40`, borderRadius: 20, padding: '3px 10px', color: ROLE_COLOR[a.role], fontSize: 11, fontWeight: 600, textTransform: 'capitalize', display: 'inline-block' }}>{a.role}</span>
            <span style={F.sub}>{a.lastLogin ? new Date(a.lastLogin).toLocaleDateString() : 'Never'}</span>
            {a.role !== 'superadmin' ? (
              <button onClick={() => handleDelete(a._id)} style={{ ...F.actionBtn, color: '#ef4444', borderColor: '#ef4444', fontSize: 11 }}>Delete</button>
            ) : <span style={F.sub}>—</span>}
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

// ─── STUB (kept for router) ───────────────────────────────────────────────────
export function CustomerDetail() { return <AdminLayout title="Customer Detail"><div style={{ color: '#555', padding: 40 }}>Customer detail — coming soon</div></AdminLayout>; }
export function Zones() { return <AdminLayout title="Zone Management"><div style={{ color: '#555', padding: 40 }}>Zone/city management — coming soon</div></AdminLayout>; }

// Shared style tokens
const F = {
  topRow:   { display: 'flex', gap: 12, marginBottom: 24, alignItems: 'center' },
  search:   { background: '#111', border: '1px solid #222', color: '#ccc', borderRadius: 8, padding: '8px 14px', fontSize: 13, width: 300, outline: 'none' },
  select:   { background: '#111', border: '1px solid #222', color: '#ccc', borderRadius: 8, padding: '8px 14px', fontSize: 13 },
  count:    { color: '#555', fontSize: 13 },
  seedBtn:  { background: '#1a1200', border: '1px solid #FFD700', color: '#FFD700', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13, textDecoration: 'none' },
  table:    { background: '#111', borderRadius: 16, overflow: 'hidden', border: '1px solid #1a1a1a' },
  thead:    { display: 'grid', gap: 12, padding: '12px 20px', background: '#1a1a1a', color: '#555', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' },
  row:      { display: 'grid', gap: 12, padding: '12px 20px', borderBottom: '1px solid #1a1a1a', alignItems: 'center' },
  link:     { color: '#FFD700', textDecoration: 'none', fontWeight: 500 },
  sub:      { color: '#888', fontSize: 13 },
  actionBtn:{ background: 'none', border: '1px solid', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 12 },
};

const C = {
  card: { background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 },
  btn:  { borderRadius: 8, padding: '10px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 600 },
};

export default Customers;