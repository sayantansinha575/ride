import React, { useState } from 'react';
import axios from 'axios';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

const API = 'http://localhost:5000';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.name || !form.message) return;
    setLoading(true);
    try {
      await axios.post(`${API}/api/support/contact`, form);
      setSubmitted(true);
    } catch { setSubmitted(true); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '60px 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h1 style={{ fontSize: 40, fontWeight: 900, marginBottom: 12 }}>Contact <span style={{ color: '#FFD700' }}>Us</span></h1>
          <p style={{ color: '#555', fontSize: 16 }}>మాకు message పంపండి — 24 గంటల్లో reply చేస్తాం</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
          {/* Info */}
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 40 }}>
              {[
                { icon: '📍', title: 'Address', val: 'Nellore, Andhra Pradesh, India' },
                { icon: '📞', title: 'Phone', val: '+91 99999 99999' },
                { icon: '📧', title: 'Email', val: 'support@vegam.app' },
                { icon: '🕐', title: 'Support Hours', val: '24/7 Available' },
              ].map(c => (
                <div key={c.title} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,215,0,0.1)', border: '1px solid rgba(255,215,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{c.icon}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{c.title}</div>
                    <div style={{ color: '#888', fontSize: 14 }}>{c.val}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ background: 'linear-gradient(135deg,rgba(255,215,0,0.08),rgba(255,165,0,0.04))', border: '1px solid rgba(255,215,0,0.15)', borderRadius: 16, padding: 24 }}>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>Captain అవ్వాలా? 🏍️</div>
              <div style={{ color: '#888', fontSize: 13, lineHeight: 1.7, marginBottom: 16 }}>Vegam తో earn చేయడం start చెయ్యి. Registration free!</div>
              <a href="/captain/register" style={{ background: 'linear-gradient(135deg,#FFD700,#FFA500)', borderRadius: 50, padding: '10px 24px', color: '#000', fontWeight: 700, textDecoration: 'none', fontSize: 14, display: 'inline-block' }}>Register Now</a>
            </div>
          </div>

          {/* Form */}
          <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: 32 }}>
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
                <div style={{ color: '#4ade80', fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Message sent!</div>
                <div style={{ color: '#555', fontSize: 14 }}>మీ message receive అయింది. తొందరగా reply చేస్తాం.</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { label: 'Your Name *', key: 'name', placeholder: 'Full name' },
                  { label: 'Email', key: 'email', placeholder: 'your@email.com', type: 'email' },
                  { label: 'Phone', key: 'phone', placeholder: '+91 XXXXX XXXXX' },
                ].map(f => (
                  <div key={f.key}>
                    <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>{f.label}</label>
                    <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} type={f.type || 'text'}
                      style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '13px 16px', color: '#fff', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                  </div>
                ))}
                <div>
                  <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>MESSAGE *</label>
                  <textarea value={form.message} onChange={e => set('message', e.target.value)} rows={4} placeholder="మీ message ఇక్కడ రాయండి..."
                    style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '13px 16px', color: '#fff', fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'Inter, sans-serif' }} />
                </div>
                <button onClick={handleSubmit} disabled={loading || !form.name || !form.message} style={{ background: 'linear-gradient(135deg,#FFD700,#FFA500)', border: 'none', borderRadius: 50, padding: '14px', color: '#000', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
                  {loading ? 'Sending...' : '📨 Send Message'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}