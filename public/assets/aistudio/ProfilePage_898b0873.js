import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

const API = 'http://localhost:5000';

export default function ProfilePage() {
  const { user, loginUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('vegam_token');
      const res = await axios.put(`${API}/api/user/profile`, { name, email }, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.success) { loginUser(token, { ...user, name, email }); setMsg('Profile updated!'); }
    } catch { setMsg('Update failed.'); }
    finally { setLoading(false); setTimeout(() => setMsg(''), 3000); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '32px 20px 60px' }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 28 }}>My Profile</h1>

        {/* Avatar */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg,#FFD700,#FFA500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, color: '#000', margin: '0 auto 12px' }}>
            {user?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div style={{ fontWeight: 700, fontSize: 18 }}>{user?.name}</div>
          <div style={{ color: '#555', fontSize: 14 }}>{user?.phone}</div>
        </div>

        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>FULL NAME</label>
              <input value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '13px 16px', color: '#fff', fontSize: 15, outline: 'none', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>EMAIL (optional)</label>
              <input value={email} onChange={e => setEmail(e.target.value)} type="email" style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '13px 16px', color: '#fff', fontSize: 15, outline: 'none', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>PHONE NUMBER</label>
              <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.04)', borderRadius: 10, padding: '13px 16px', color: '#555', fontSize: 15 }}>{user?.phone} (cannot change)</div>
            </div>
          </div>
          {msg && <div style={{ color: msg.includes('updated') ? '#4ade80' : '#f87171', fontSize: 13, marginTop: 12 }}>{msg}</div>}
          <button onClick={handleSave} disabled={loading} style={{ width: '100%', background: 'linear-gradient(135deg,#FFD700,#FFA500)', border: 'none', borderRadius: 50, padding: '14px', color: '#000', fontWeight: 700, fontSize: 15, cursor: 'pointer', marginTop: 20 }}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
          {[
            { label: 'Total Rides', value: user?.totalRides || 0 },
            { label: 'Wallet', value: `₹${user?.wallet || 0}` },
            { label: 'Referral Code', value: user?.referralCode || '—' },
          ].map(s => (
            <div key={s.label} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '16px 12px', textAlign: 'center' }}>
              <div style={{ color: '#FFD700', fontWeight: 800, fontSize: 18 }}>{s.value}</div>
              <div style={{ color: '#555', fontSize: 11, marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}