import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

const TOPICS = [
  { icon: '🚀', title: 'How to Book', items: ['Home page లో "Book a Ride" click చెయ్యి', 'Service select చెయ్యి (Bike/Auto/Cab...)', 'Pickup & drop location enter చెయ్యి', 'Fare estimate చూసి Confirm చెయ్యి', 'Captain accept చేసిన తర్వాత track చెయ్యి'] },
  { icon: '💳', title: 'Payments', items: ['UPI, Card, Net Banking, Wallet — అన్నీ accept', 'Wallet లో money add చేయవచ్చు', 'Failed payment కి automatic refund 24hrs', 'Invoice email కి send చేయబడుతుంది'] },
  { icon: '❌', title: 'Cancellations', items: ['Captain assign కాకముందే free cancel', 'Captain assign తర్వాత cancel fee applicable', 'Refund 3-5 business days', 'Emergency cancel కి support contact'] },
  { icon: '⭐', title: 'Ratings', items: ['Ride complete అయిన తర్వాత captain rate చెయ్యి', '1-5 stars + feedback', 'Low rated captains review లో ఉంటారు', 'మీ rating కూడా track అవుతుంది'] },
];

export default function HelpPage() {
  const [open, setOpen] = useState(null);
  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '60px 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h1 style={{ fontSize: 40, fontWeight: 900, marginBottom: 12 }}>Help <span style={{ color: '#FFD700' }}>Center</span></h1>
          <p style={{ color: '#555', fontSize: 16 }}>మీకు help కావాలా? ఇక్కడ answers చూడండి</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(380px,1fr))', gap: 20, marginBottom: 48 }}>
          {TOPICS.map((t, ti) => (
            <div key={t.title} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
              <div onClick={() => setOpen(open === ti ? null : ti)} style={{ padding: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 24 }}>{t.icon}</span>
                <span style={{ fontWeight: 700, fontSize: 16, flex: 1 }}>{t.title}</span>
                <span style={{ color: '#FFD700' }}>{open === ti ? '▲' : '▼'}</span>
              </div>
              {open === ti && (
                <div style={{ padding: '0 20px 20px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  {t.items.map((item, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, padding: '10px 0', borderBottom: i < t.items.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                      <span style={{ color: '#FFD700', fontSize: 12, marginTop: 2 }}>→</span>
                      <span style={{ color: '#888', fontSize: 13, lineHeight: 1.6 }}>{item}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: '40px 24px' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🤝</div>
          <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 8 }}>Still need help?</div>
          <div style={{ color: '#555', fontSize: 14, marginBottom: 24 }}>మా support team 24/7 available గా ఉంది</div>
          <Link to="/contact" style={{ background: 'linear-gradient(135deg,#FFD700,#FFA500)', borderRadius: 50, padding: '12px 32px', color: '#000', fontWeight: 700, textDecoration: 'none', fontSize: 15 }}>Contact Support</Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}