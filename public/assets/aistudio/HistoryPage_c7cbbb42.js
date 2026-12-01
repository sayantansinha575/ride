import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

const API = 'http://localhost:5000';

const STATUS_COLORS = {
  completed: '#4ade80', cancelled: '#f87171', ongoing: '#FFD700', pending: '#fb923c',
};

export default function HistoryPage() {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const token = localStorage.getItem('vegam_token');
    axios.get(`${API}/api/rides/my`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (r.data.success) setRides(r.data.rides || []); })
      .catch(() => setRides([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? rides : rides.filter(r => r.status === filter);

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '32px 20px 60px' }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>My Rides</h1>
        <p style={{ color: '#555', fontSize: 14, marginBottom: 24 }}>మీ అన్ని rides history ఇక్కడ చూడవచ్చు</p>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {['all', 'completed', 'cancelled', 'ongoing'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              background: filter === f ? 'linear-gradient(135deg,#FFD700,#FFA500)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${filter === f ? 'transparent' : 'rgba(255,255,255,0.08)'}`,
              borderRadius: 50, padding: '7px 18px', color: filter === f ? '#000' : '#888',
              cursor: 'pointer', fontSize: 13, fontWeight: filter === f ? 700 : 400, textTransform: 'capitalize',
            }}>{f === 'all' ? 'All Rides' : f}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#444' }}>⏳ Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🏍️</div>
            <div style={{ color: '#444', fontSize: 16 }}>No rides found</div>
            <Link to="/book" style={{ display: 'inline-block', marginTop: 20, background: 'linear-gradient(135deg,#FFD700,#FFA500)', borderRadius: 50, padding: '12px 28px', color: '#000', fontWeight: 700, textDecoration: 'none' }}>Book First Ride</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map((ride, i) => (
              <div key={i} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '18px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15, textTransform: 'capitalize' }}>{ride.serviceType || 'Ride'}</div>
                    <div style={{ color: '#555', fontSize: 12, marginTop: 2 }}>{ride.rideId || `#${i + 1}`} • {new Date(ride.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  </div>
                  <div style={{ background: `${STATUS_COLORS[ride.status] || '#888'}18`, border: `1px solid ${STATUS_COLORS[ride.status] || '#888'}40`, borderRadius: 20, padding: '4px 12px', color: STATUS_COLORS[ride.status] || '#888', fontSize: 12, fontWeight: 600, textTransform: 'capitalize' }}>{ride.status}</div>
                </div>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 12 }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                    <span style={{ color: '#4ade80', fontSize: 12 }}>●</span>
                    <span style={{ color: '#888', fontSize: 13 }}>{ride.pickup?.address || 'Pickup location'}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <span style={{ color: '#f87171', fontSize: 12 }}>●</span>
                    <span style={{ color: '#888', fontSize: 13 }}>{ride.drop?.address || 'Drop location'}</span>
                  </div>
                </div>
                {ride.status === 'completed' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ color: '#555', fontSize: 13 }}>{ride.distance || ride.estimatedDistance || 0} km</span>
                    <span style={{ color: '#FFD700', fontWeight: 700, fontSize: 15 }}>₹{ride.fare || ride.estimatedFare || 0}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}