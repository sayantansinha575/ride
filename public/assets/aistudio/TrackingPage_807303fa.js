import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Header from '../../components/layout/Header';

const API = 'http://localhost:5000';

const RIDE_STEPS = [
  { key: 'pending',   icon: '🔍', label: 'Finding Captain...' },
  { key: 'accepted',  icon: '🏍️', label: 'Captain Coming' },
  { key: 'arrived',   icon: '📍', label: 'Captain Arrived' },
  { key: 'ongoing',   icon: '🚀', label: 'Ride Started' },
  { key: 'completed', icon: '✅', label: 'Completed' },
];

export default function TrackingPage() {
  const { id } = useParams();
  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dots, setDots] = useState('');

  const token = localStorage.getItem('vegam_token');

  useEffect(() => {
    fetchRide();
    const interval = setInterval(fetchRide, 5000); // poll every 5s
    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    const t = setInterval(() => setDots(d => d.length >= 3 ? '' : d + '.'), 500);
    return () => clearInterval(t);
  }, []);

  const fetchRide = async () => {
    try {
      const res = await axios.get(`${API}/api/rides/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.success) setRide(res.data.ride);
    } catch {}
    finally { setLoading(false); }
  };

  const handleCancel = async () => {
    if (!window.confirm('Ride cancel చేయాలా?')) return;
    try {
      await axios.post(`${API}/api/rides/${id}/cancel`, {}, { headers: { Authorization: `Bearer ${token}` } });
      fetchRide();
    } catch {}
  };

  const stepIndex = ride ? RIDE_STEPS.findIndex(s => s.key === ride.status) : 0;

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFD700', fontFamily: 'Inter, sans-serif', fontSize: 18 }}>
      Loading{dots}
    </div>
  );

  if (!ride) return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, fontFamily: 'Inter, sans-serif' }}>
      <div style={{ fontSize: 48 }}>❌</div>
      <div style={{ color: '#fff', fontSize: 18 }}>Ride not found</div>
      <Link to="/dashboard" style={{ color: '#FFD700', textDecoration: 'none' }}>← Dashboard</Link>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif', paddingBottom: 40 }}>
      <Header />
      <div style={{ maxWidth: 600, margin: '0 auto', padding: '24px 20px' }}>

        {/* Ride ID */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>Tracking Ride</h1>
            <div style={{ color: '#555', fontSize: 13, marginTop: 4 }}>{ride.rideId || id}</div>
          </div>
          <Link to="/dashboard" style={{ color: '#888', textDecoration: 'none', fontSize: 13, border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '7px 14px' }}>← Back</Link>
        </div>

        {/* Status steps */}
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: '28px 24px', marginBottom: 20 }}>
          {RIDE_STEPS.slice(0, 5).map((step, i) => {
            const done = i < stepIndex;
            const active = i === stepIndex;
            return (
              <div key={step.key} style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: i < 4 ? 0 : 0 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                    background: done ? '#FFD700' : active ? 'linear-gradient(135deg,#FFD700,#FFA500)' : 'rgba(255,255,255,0.06)',
                    border: active ? 'none' : done ? 'none' : '1px solid rgba(255,255,255,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: done ? 16 : 18,
                    boxShadow: active ? '0 0 16px rgba(255,215,0,0.4)' : 'none',
                  }}>{done ? '✓' : step.icon}</div>
                  {i < 4 && <div style={{ width: 2, height: 32, background: done ? '#FFD700' : 'rgba(255,255,255,0.06)', margin: '4px 0' }} />}
                </div>
                <div style={{ paddingTop: 8, paddingBottom: i < 4 ? 0 : 0 }}>
                  <div style={{ fontWeight: active ? 700 : 500, fontSize: 15, color: active ? '#FFD700' : done ? '#fff' : '#555' }}>
                    {step.label}{active && ride.status === 'pending' ? dots : ''}
                  </div>
                  {active && ride.status === 'pending' && (
                    <div style={{ color: '#555', fontSize: 12, marginTop: 4 }}>Captain assign అవుతున్నారు...</div>
                  )}
                  {active && ride.status === 'accepted' && ride.captain && (
                    <div style={{ color: '#888', fontSize: 12, marginTop: 4 }}>Captain మీ దగ్గరకు వస్తున్నారు</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Captain info */}
        {ride.captain && ride.status !== 'pending' && ride.status !== 'completed' && (
          <div style={{ background: '#111', border: '1px solid rgba(255,215,0,0.15)', borderRadius: 16, padding: '20px', marginBottom: 20 }}>
            <div style={{ color: '#888', fontSize: 12, marginBottom: 12 }}>YOUR CAPTAIN</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 50, height: 50, borderRadius: '50%', background: 'linear-gradient(135deg,#FFD700,#FFA500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: '#000' }}>
                {ride.captain?.name?.[0] || 'C'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{ride.captain?.name || 'Captain'}</div>
                <div style={{ color: '#888', fontSize: 13 }}>⭐ {ride.captain?.rating || '4.5'} • {ride.captain?.vehicleNumber || 'AP XX XX XXXX'}</div>
              </div>
              <a href={`tel:${ride.captain?.phone}`} style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.25)', borderRadius: 12, padding: '10px 16px', color: '#4ade80', textDecoration: 'none', fontSize: 20 }}>📞</a>
            </div>
          </div>
        )}

        {/* Ride details */}
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '20px', marginBottom: 20 }}>
          <div style={{ color: '#888', fontSize: 12, marginBottom: 14 }}>RIDE DETAILS</div>
          {[
            { icon: '📍', label: 'Pickup', val: ride.pickup?.address },
            { icon: '🏁', label: 'Drop', val: ride.drop?.address },
            { icon: '📏', label: 'Distance', val: `${ride.estimatedDistance || 0} km` },
            { icon: '💰', label: 'Fare', val: `₹${ride.estimatedFare || 0}` },
          ].map(r => (
            <div key={r.label} style={{ display: 'flex', gap: 10, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <span style={{ fontSize: 16 }}>{r.icon}</span>
              <span style={{ color: '#666', fontSize: 13, minWidth: 60 }}>{r.label}</span>
              <span style={{ color: '#ccc', fontSize: 13 }}>{r.val}</span>
            </div>
          ))}
        </div>

        {/* Completed */}
        {ride.status === 'completed' && (
          <div style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.25)', borderRadius: 16, padding: '24px', marginBottom: 20, textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>🎉</div>
            <div style={{ color: '#4ade80', fontWeight: 700, fontSize: 18, marginBottom: 4 }}>Ride Completed!</div>
            <div style={{ color: '#888', fontSize: 14 }}>₹{ride.fare || ride.estimatedFare} paid • Thank you for riding with Vegam!</div>
            <Link to="/dashboard" style={{ display: 'inline-block', marginTop: 16, background: 'linear-gradient(135deg,#FFD700,#FFA500)', borderRadius: 50, padding: '12px 28px', color: '#000', fontWeight: 700, textDecoration: 'none' }}>Back to Dashboard</Link>
          </div>
        )}

        {/* Cancel button */}
        {['pending', 'accepted'].includes(ride.status) && (
          <button onClick={handleCancel} style={{ width: '100%', background: 'rgba(255,107,107,0.08)', border: '1px solid rgba(255,107,107,0.25)', borderRadius: 50, padding: '14px', color: '#ff6b6b', cursor: 'pointer', fontSize: 15, fontWeight: 600 }}>
            Cancel Ride
          </button>
        )}
      </div>
    </div>
  );
}