import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const API = 'http://localhost:5000';

export default function CaptainDashboard() {
  const { captain, logout } = useAuth();
  const navigate = useNavigate();
  const [online, setOnline] = useState(false);
  const [stats, setStats] = useState({ todayEarnings: 0, todayRides: 0, totalEarnings: 0, totalRides: 0, rating: 0 });
  const [activeRide, setActiveRide] = useState(null);
  const [incomingRide, setIncomingRide] = useState(null);
  const [timer, setTimer] = useState(30);
  const [recentRides, setRecentRides] = useState([]);
  const timerRef = useRef(null);

  const token = localStorage.getItem('vegam_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchStats();
    fetchRecentRides();
  }, []);

  // Timer for incoming ride
  useEffect(() => {
    if (incomingRide) {
      setTimer(30);
      timerRef.current = setInterval(() => {
        setTimer(t => {
          if (t <= 1) { clearInterval(timerRef.current); setIncomingRide(null); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [incomingRide]);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API}/api/captain/stats`, { headers });
      if (res.data.success) setStats(res.data.stats);
    } catch {}
  };

  const fetchRecentRides = async () => {
    try {
      const res = await axios.get(`${API}/api/captain/rides?limit=5`, { headers });
      if (res.data.success) setRecentRides(res.data.rides || []);
    } catch {}
  };

  const toggleOnline = async () => {
    try {
      const res = await axios.post(`${API}/api/captain/toggle-status`, { isOnline: !online }, { headers });
      if (res.data.success) setOnline(!online);
    } catch { setOnline(!online); }
  };

  const acceptRide = async () => {
    clearInterval(timerRef.current);
    try {
      await axios.post(`${API}/api/rides/${incomingRide._id}/accept`, {}, { headers });
      setActiveRide(incomingRide);
      setIncomingRide(null);
    } catch { setActiveRide(incomingRide); setIncomingRide(null); }
  };

  const rejectRide = () => { clearInterval(timerRef.current); setIncomingRide(null); };

  const handleLogout = () => { logout(); navigate('/'); };

  const statusColor = captain?.status === 'approved' ? '#4ade80' : captain?.status === 'pending' ? '#facc15' : '#f87171';
  const statusText = captain?.status === 'approved' ? 'Approved' : captain?.status === 'pending' ? 'Pending Approval' : 'Rejected';

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif', paddingBottom: 40 }}>

      {/* Header */}
      <div style={{ background: '#111', borderBottom: '1px solid rgba(255,215,0,0.1)', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg,#FFD700,#FFA500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 900, color: '#000' }}>వ</div>
          <div>
            <div style={{ fontWeight: 700, color: '#fff', fontSize: 15 }}>{captain?.name || 'Captain'}</div>
            <div style={{ fontSize: 11, color: statusColor }}>● {statusText}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/captain/profile" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '7px 14px', color: '#ccc', textDecoration: 'none', fontSize: 13 }}>Profile</Link>
          <button onClick={handleLogout} style={{ background: 'transparent', border: '1px solid rgba(255,60,60,0.3)', borderRadius: 8, padding: '7px 14px', color: '#ff6b6b', cursor: 'pointer', fontSize: 13 }}>Logout</button>
        </div>
      </div>

      <div style={{ maxWidth: 600, margin: '0 auto', padding: '24px 16px' }}>

        {/* Approval pending banner */}
        {captain?.status === 'pending' && (
          <div style={{ background: 'rgba(250,204,21,0.08)', border: '1px solid rgba(250,204,21,0.25)', borderRadius: 14, padding: '16px 20px', marginBottom: 20, fontSize: 13, color: '#facc15', lineHeight: 1.7 }}>
            ⏳ <strong>Documents Review లో ఉన్నాయి.</strong><br />
            Admin approve చేసిన తర్వాత rides accept చేయవచ్చు. సాధారణంగా 24–48 గంటలు పడుతుంది.
          </div>
        )}

        {/* Online toggle */}
        {captain?.status === 'approved' && (
          <div style={{ background: online ? 'rgba(74,222,128,0.08)' : '#111', border: `1px solid ${online ? 'rgba(74,222,128,0.3)' : 'rgba(255,255,255,0.06)'}`, borderRadius: 20, padding: '24px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 18, color: online ? '#4ade80' : '#ccc' }}>{online ? '🟢 You are Online' : '⚫ You are Offline'}</div>
              <div style={{ color: '#555', fontSize: 13, marginTop: 4 }}>{online ? 'Ride requests receive అవుతున్నాయి' : 'Toggle చేసి rides accept చెయ్యి'}</div>
            </div>
            <div onClick={toggleOnline} style={{
              width: 60, height: 32, borderRadius: 16,
              background: online ? '#4ade80' : 'rgba(255,255,255,0.1)',
              position: 'relative', cursor: 'pointer', transition: 'all 0.3s',
            }}>
              <div style={{
                width: 26, height: 26, borderRadius: '50%', background: '#fff',
                position: 'absolute', top: 3, left: online ? 31 : 3,
                transition: 'left 0.3s', boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
              }} />
            </div>
          </div>
        )}

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12, marginBottom: 20 }}>
          {[
            { label: "Today's Earnings", value: `₹${stats.todayEarnings}`, icon: '💰', color: '#FFD700' },
            { label: "Today's Rides", value: stats.todayRides, icon: '🏍️', color: '#4ade80' },
            { label: 'Total Earnings', value: `₹${stats.totalEarnings}`, icon: '📈', color: '#a78bfa' },
            { label: 'Rating', value: stats.rating ? `⭐ ${stats.rating}` : 'No rides yet', icon: '⭐', color: '#fb923c' },
          ].map(s => (
            <div key={s.label} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '18px 16px' }}>
              <div style={{ fontSize: 22, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ color: s.color, fontSize: 22, fontWeight: 800 }}>{s.value}</div>
              <div style={{ color: '#555', fontSize: 12, marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Active ride */}
        {activeRide && (
          <div style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.25)', borderRadius: 16, padding: 20, marginBottom: 20 }}>
            <div style={{ color: '#4ade80', fontWeight: 700, fontSize: 15, marginBottom: 12 }}>🚀 Active Ride</div>
            <div style={{ color: '#ccc', fontSize: 13, lineHeight: 2 }}>
              <div>📍 Pickup: {activeRide.pickup?.address || '—'}</div>
              <div>🏁 Drop: {activeRide.drop?.address || '—'}</div>
              <div>💰 Fare: ₹{activeRide.estimatedFare}</div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              {['Arrived', 'Start Ride', 'Complete'].map(action => (
                <button key={action} style={{ flex: 1, background: 'rgba(74,222,128,0.15)', border: '1px solid rgba(74,222,128,0.3)', borderRadius: 10, padding: '10px', color: '#4ade80', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>{action}</button>
              ))}
            </div>
          </div>
        )}

        {/* Quick nav */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 24 }}>
          {[
            { to: '/captain/rides', icon: '📋', label: 'My Rides' },
            { to: '/captain/earnings', icon: '💳', label: 'Earnings' },
            { to: '/captain/documents', icon: '📄', label: 'Documents' },
          ].map(item => (
            <Link key={item.to} to={item.to} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '16px 12px', textDecoration: 'none', textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{item.icon}</div>
              <div style={{ color: '#ccc', fontSize: 13, fontWeight: 500 }}>{item.label}</div>
            </Link>
          ))}
        </div>

        {/* Recent rides */}
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Recent Rides</div>
            <Link to="/captain/rides" style={{ color: '#FFD700', fontSize: 13, textDecoration: 'none' }}>View all</Link>
          </div>
          {recentRides.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', color: '#444', fontSize: 14 }}>
              {online ? '⏳ Ride requests కోసం wait చేస్తున్నాం...' : 'Online అవ్వండి rides రావడానికి'}
            </div>
          ) : recentRides.map((r, i) => (
            <div key={i} style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 13, color: '#ccc' }}>{r.pickup?.address?.slice(0, 30)}...</div>
                <div style={{ fontSize: 11, color: '#555', marginTop: 2 }}>{new Date(r.createdAt).toLocaleDateString()}</div>
              </div>
              <div style={{ color: '#FFD700', fontWeight: 700 }}>₹{r.fare || r.estimatedFare}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Incoming ride popup */}
      {incomingRide && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 20 }}>
          <div style={{ background: '#111', border: '1px solid rgba(255,215,0,0.3)', borderRadius: 24, padding: 28, width: '100%', maxWidth: 380, textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>🚀</div>
            <div style={{ color: '#FFD700', fontWeight: 800, fontSize: 20, marginBottom: 4 }}>New Ride Request!</div>
            <div style={{ color: '#4ade80', fontSize: 32, fontWeight: 900, marginBottom: 16 }}>{timer}s</div>
            <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: '16px', marginBottom: 20, textAlign: 'left' }}>
              <div style={{ color: '#888', fontSize: 12, marginBottom: 10 }}>RIDE DETAILS</div>
              <div style={{ color: '#ccc', fontSize: 13, lineHeight: 2.2 }}>
                <div>📍 {incomingRide.pickup?.address}</div>
                <div>🏁 {incomingRide.drop?.address}</div>
                <div>📏 {incomingRide.estimatedDistance} km</div>
                <div style={{ color: '#FFD700', fontWeight: 700 }}>💰 ₹{incomingRide.estimatedFare}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={rejectRide} style={{ flex: 1, background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)', borderRadius: 50, padding: '14px', color: '#ff6b6b', cursor: 'pointer', fontWeight: 700, fontSize: 15 }}>✕ Reject</button>
              <button onClick={acceptRide} style={{ flex: 2, background: 'linear-gradient(135deg,#FFD700,#FFA500)', border: 'none', borderRadius: 50, padding: '14px', color: '#000', cursor: 'pointer', fontWeight: 700, fontSize: 15 }}>✓ Accept</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}