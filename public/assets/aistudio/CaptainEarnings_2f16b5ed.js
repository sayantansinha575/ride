import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:5000';

export default function CaptainEarnings() {
  const [data, setData] = useState({ today: 0, week: 0, month: 0, total: 0, pendingPayout: 0 });
  const [payouts, setPayouts] = useState([]);
  const token = localStorage.getItem('vegam_token');

  useEffect(() => {
    axios.get(`${API}/api/captain/earnings`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (r.data.success) { setData(r.data.summary || data); setPayouts(r.data.payouts || []); } })
      .catch(() => {});
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif', paddingBottom: 40 }}>
      <div style={{ background: '#111', borderBottom: '1px solid rgba(255,215,0,0.1)', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <Link to="/captain/dashboard" style={{ color: '#555', textDecoration: 'none', fontSize: 20 }}>←</Link>
        <div style={{ fontWeight: 700, fontSize: 18 }}>My Earnings</div>
      </div>
      <div style={{ maxWidth: 600, margin: '0 auto', padding: '24px 16px' }}>
        {/* Summary cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12, marginBottom: 24 }}>
          {[
            { label: "Today", value: `₹${data.today}`, color: '#FFD700' },
            { label: "This Week", value: `₹${data.week}`, color: '#4ade80' },
            { label: "This Month", value: `₹${data.month}`, color: '#a78bfa' },
            { label: "Total Earned", value: `₹${data.total}`, color: '#fb923c' },
          ].map(s => (
            <div key={s.label} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '20px 16px' }}>
              <div style={{ color: '#555', fontSize: 12, marginBottom: 8 }}>{s.label}</div>
              <div style={{ color: s.color, fontSize: 26, fontWeight: 800 }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Pending payout */}
        {data.pendingPayout > 0 && (
          <div style={{ background: 'rgba(255,215,0,0.06)', border: '1px solid rgba(255,215,0,0.2)', borderRadius: 14, padding: '18px 20px', marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Pending Payout</div>
              <div style={{ color: '#888', fontSize: 12, marginTop: 4 }}>Next settlement: Tomorrow</div>
            </div>
            <div style={{ color: '#FFD700', fontSize: 22, fontWeight: 800 }}>₹{data.pendingPayout}</div>
          </div>
        )}

        {/* Payout history */}
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', fontWeight: 700, fontSize: 15 }}>Payout History</div>
          {payouts.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#444', fontSize: 14 }}>No payouts yet. Rides complete చెయ్యి!</div>
          ) : payouts.map((p, i) => (
            <div key={i} style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 14, color: '#ccc' }}>{p.description || 'Ride earnings'}</div>
                <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>{new Date(p.createdAt).toLocaleDateString()}</div>
              </div>
              <div style={{ color: '#4ade80', fontWeight: 700 }}>+₹{p.amount}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}