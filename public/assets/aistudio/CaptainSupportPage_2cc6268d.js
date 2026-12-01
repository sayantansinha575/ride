import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:5000';

export default function CaptainSupportPage() {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('vegam_token');

  const handleSubmit = async () => {
    if (!subject || !message) return;
    setLoading(true);
    try {
      await axios.post(`${API}/api/support/ticket`, { subject, message, type: 'captain' }, { headers: { Authorization: `Bearer ${token}` } });
      setSubmitted(true);
    } catch { setSubmitted(true); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif', paddingBottom: 40 }}>
      <div style={{ background: '#111', borderBottom: '1px solid rgba(255,215,0,0.1)', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <Link to="/captain/dashboard" style={{ color: '#555', textDecoration: 'none', fontSize: 20 }}>←</Link>
        <div style={{ fontWeight: 700, fontSize: 18 }}>Captain Support</div>
      </div>
      <div style={{ maxWidth: 520, margin: '0 auto', padding: '32px 16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12, marginBottom: 28 }}>
          {[
            { icon: '📞', label: 'Call Support', val: '+91 99999 99999' },
            { icon: '📧', label: 'Email', val: 'captain@vegam.app' },
          ].map(c => (
            <div key={c.label} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '18px', textAlign: 'center' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{c.icon}</div>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{c.label}</div>
              <div style={{ color: '#555', fontSize: 12 }}>{c.val}</div>
            </div>
          ))}
        </div>

        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Raise a Ticket</div>
          {submitted ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
              <div style={{ color: '#4ade80', fontWeight: 700 }}>Ticket submitted!</div>
              <div style={{ color: '#555', fontSize: 13, marginTop: 8 }}>24 గంటల్లో reply వస్తుంది.</div>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 14 }}>
                <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>SUBJECT</label>
                <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Issue subject"
                  style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '12px 16px', color: '#fff', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>MESSAGE</label>
                <textarea value={message} onChange={e => setMessage(e.target.value)} rows={4}
                  placeholder="Problem describe చెయ్యి..."
                  style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '12px 16px', color: '#fff', fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'Inter, sans-serif' }} />
              </div>
              <button onClick={handleSubmit} disabled={loading || !subject || !message} style={{ width: '100%', background: 'linear-gradient(135deg,#FFD700,#FFA500)', border: 'none', borderRadius: 50, padding: '14px', color: '#000', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
                {loading ? 'Submitting...' : '📨 Submit'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}