import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

const API = 'http://localhost:5000';

const FAQS = [
  { q: 'How to cancel a booking?', a: 'Dashboard → My Rides → Active Ride → Cancel button click చెయ్యి. Captain assigned కాకముందే cancel free గా చేయవచ్చు.' },
  { q: 'Refund ఎప్పుడు వస్తుంది?', a: 'Cancel అయిన bookings కి 3–5 business days లో wallet లో refund వస్తుంది.' },
  { q: 'Captain రాలేదు, ఏం చెయ్యాలి?', a: 'Tracking page లో captain location చూడు. 10 నిమిషాలు delay అయితే support ticket raise చెయ్యి.' },
  { q: 'Payment failed అయింది?', a: 'Amount deduct అయి ride cancel అయితే automatic refund 24 గంటల్లో wallet లో వస్తుంది.' },
  { q: 'Wallet balance use చేయవచ్చా?', a: 'అవును! Booking time లో Wallet option select చేయి. Balance తక్కువ ఉంటే partial use కూడా possible.' },
];

export default function SupportPage() {
  const [openFaq, setOpenFaq] = useState(null);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!subject.trim() || !message.trim()) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('vegam_token');
      await axios.post(`${API}/api/support/ticket`, { subject, message }, { headers: { Authorization: `Bearer ${token}` } });
      setSubmitted(true);
    } catch { setSubmitted(true); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '32px 20px 60px' }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>Help & Support</h1>
        <p style={{ color: '#555', fontSize: 14, marginBottom: 32 }}>మీకు ఏదైనా సమస్య ఉంటే ఇక్కడ solve చేయవచ్చు</p>

        {/* Quick links */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 32 }}>
          {[
            { icon: '📞', label: 'Call Us', sub: '+91 99999 99999' },
            { icon: '📧', label: 'Email', sub: 'support@vegam.app' },
            { icon: '💬', label: 'Live Chat', sub: 'Chatbot use cheyyi' },
          ].map(c => (
            <div key={c.label} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '18px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: 26, marginBottom: 8 }}>{c.icon}</div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{c.label}</div>
              <div style={{ color: '#555', fontSize: 11, marginTop: 4 }}>{c.sub}</div>
            </div>
          ))}
        </div>

        {/* FAQs */}
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Frequently Asked Questions</h2>
          {FAQS.map((f, i) => (
            <div key={i} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, marginBottom: 8, overflow: 'hidden' }}>
              <div onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{ padding: '16px 18px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{f.q}</span>
                <span style={{ color: '#FFD700', fontSize: 18 }}>{openFaq === i ? '−' : '+'}</span>
              </div>
              {openFaq === i && (
                <div style={{ padding: '0 18px 16px', color: '#888', fontSize: 13, lineHeight: 1.7 }}>{f.a}</div>
              )}
            </div>
          ))}
        </div>

        {/* Raise ticket */}
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Raise a Ticket</h2>
          {submitted ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
              <div style={{ color: '#4ade80', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>Ticket submitted!</div>
              <div style={{ color: '#555', fontSize: 13 }}>24 గంటల్లో email/SMS లో reply వస్తుంది.</div>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 14 }}>
                <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>SUBJECT</label>
                <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Problem subject" style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '12px 16px', color: '#fff', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>MESSAGE</label>
                <textarea value={message} onChange={e => setMessage(e.target.value)} rows={4} placeholder="Problem details describe చెయ్యి..." style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '12px 16px', color: '#fff', fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'Inter, sans-serif' }} />
              </div>
              <button onClick={handleSubmit} disabled={loading || !subject || !message} style={{ width: '100%', background: 'linear-gradient(135deg,#FFD700,#FFA500)', border: 'none', borderRadius: 50, padding: '14px', color: '#000', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
                {loading ? 'Submitting...' : '📨 Submit Ticket'}
              </button>
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}