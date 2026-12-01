import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:5000';

export default function CaptainRides() {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const token = localStorage.getItem('vegam_token');

  useEffect(() => {
    axios.get(`${API}/api/captain/rides`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (r.data.success) setRides(r.data.rides || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? rides : rides.filter(r => r.status === filter);

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif', paddingBottom: 40 }}>
      <div style={{ background: '#111', borderBottom: '1px solid rgba(255,215,0,0.1)', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <Link to="/captain/dashboard" style={{ color: '#555', textDecoration: 'none', fontSize: 20 }}>←</Link>
        <div style={{ fontWeight: 700, fontSize: 18 }}>My Rides</div>
      </div>
      <div style={{ maxWidth: 600, margin: '0 auto', padding: '24px 16px' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {['all', 'completed', 'cancelled', 'ongoing'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              background: filter === f ? 'linear-gradient(135deg,#FFD700,#FFA500)' : 'rgba(255,255,255,0.05)',
              border: 'none', borderRadius: 50, padding: '7px 16px',
              color: filter === f ? '#000' : '#888', cursor: 'pointer', fontSize: 13, fontWeight: filter === f ? 700 : 400, textTransform: 'capitalize',
            }}>{f === 'all' ? 'All' : f}</button>
          ))}
        </div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#444' }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#444' }}>No rides found</div>
        ) : filtered.map((ride, i) => (
          <div key={i} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '18px 20px', marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ fontWeight: 600, fontSize: 14, textTransform: 'capitalize' }}>{ride.serviceType || 'Ride'}</div>
              <div style={{ color: ride.status === 'completed' ? '#4ade80' : ride.status === 'cancelled' ? '#f87171' : '#FFD700', fontSize: 12, textTransform: 'capitalize', fontWeight: 600 }}>{ride.status}</div>
            </div>
            <div style={{ color: '#666', fontSize: 13, marginBottom: 4 }}>📍 {ride.pickup?.address}</div>
            <div style={{ color: '#666', fontSize: 13, marginBottom: 10 }}>🏁 {ride.drop?.address}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#555', fontSize: 12 }}>{new Date(ride.createdAt).toLocaleDateString()}</span>
              <span style={{ color: '#FFD700', fontWeight: 700 }}>₹{ride.fare || ride.estimatedFare}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}