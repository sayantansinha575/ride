import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const API = 'http://localhost:5000';

export default function CaptainProfile() {
  const { captain, loginCaptain } = useAuth();
  const [name, setName] = useState(captain?.name || '');
  const [email, setEmail] = useState(captain?.email || '');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('vegam_token');

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await axios.put(`${API}/api/captain/profile`, { name, email }, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.success) { loginCaptain(token, { ...captain, name, email }); setMsg('Profile updated!'); }
    } catch { setMsg('Update failed.'); }
    finally { setLoading(false); setTimeout(() => setMsg(''), 3000); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif', paddingBottom: 40 }}>
      <div style={{ background: '#111', borderBottom: '1px solid rgba(255,215,0,0.1)', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <Link to="/captain/dashboard" style={{ color: '#555', textDecoration: 'none', fontSize: 20 }}>←</Link>
        <div style={{ fontWeight: 700, fontSize: 18 }}>Captain Profile</div>
      </div>
      <div style={{ maxWidth: 520, margin: '0 auto', padding: '32px 16px' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg,#FFD700,#FFA500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, color: '#000', margin: '0 auto 12px' }}>
            {captain?.name?.[0]?.toUpperCase() || 'C'}
          </div>
          <div style={{ fontWeight: 700, fontSize: 18 }}>{captain?.name}</div>
          <div style={{ color: '#555', fontSize: 14 }}>{captain?.phone}</div>
          <div style={{ marginTop: 8, background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.25)', borderRadius: 20, padding: '4px 14px', display: 'inline-block', color: '#4ade80', fontSize: 12 }}>
            {captain?.status === 'approved' ? '✅ Verified Captain' : '⏳ Pending Approval'}
          </div>
        </div>

        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
          {[
            { label: 'FULL NAME', val: name, set: setName, type: 'text' },
            { label: 'EMAIL', val: email, set: setEmail, type: 'email' },
          ].map(f => (
            <div key={f.label} style={{ marginBottom: 16 }}>
              <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>{f.label}</label>
              <input value={f.val} onChange={e => f.set(e.target.value)} type={f.type}
                style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '13px 16px', color: '#fff', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
            </div>
          ))}
          <div style={{ marginBottom: 20 }}>
            <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>PHONE</label>
            <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.04)', borderRadius: 10, padding: '13px 16px', color: '#555', fontSize: 14 }}>{captain?.phone}</div>
          </div>
          {msg && <div style={{ color: msg.includes('updated') ? '#4ade80' : '#f87171', fontSize: 13, marginBottom: 12 }}>{msg}</div>}
          <button onClick={handleSave} disabled={loading} style={{ width: '100%', background: 'linear-gradient(135deg,#FFD700,#FFA500)', border: 'none', borderRadius: 50, padding: '14px', color: '#000', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
          {[
            { label: 'Total Rides', val: captain?.totalRides || 0 },
            { label: 'Rating', val: captain?.rating ? `⭐${captain.rating}` : 'N/A' },
            { label: 'Vehicle', val: captain?.vehicleType || '—' },
          ].map(s => (
            <div key={s.label} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '16px 12px', textAlign: 'center' }}>
              <div style={{ color: '#FFD700', fontWeight: 800, fontSize: 18 }}>{s.val}</div>
              <div style={{ color: '#555', fontSize: 11, marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}