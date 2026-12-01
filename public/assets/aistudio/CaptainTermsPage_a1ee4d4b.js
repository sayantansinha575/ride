import React from 'react';
import { Link } from 'react-router-dom';

export default function CaptainTermsPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif', paddingBottom: 40 }}>
      <div style={{ background: '#111', borderBottom: '1px solid rgba(255,215,0,0.1)', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <Link to="/captain/register" style={{ color: '#555', textDecoration: 'none', fontSize: 20 }}>←</Link>
        <div style={{ fontWeight: 700, fontSize: 18 }}>Captain Terms</div>
      </div>
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '40px 20px' }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Captain <span style={{ color: '#FFD700' }}>Agreement</span></h1>
        <p style={{ color: '#555', fontSize: 13, marginBottom: 36 }}>Last updated: June 2026</p>
        {[
          { title: '1. Independent Contractor', content: 'Captain గా Vegam తో join అవ్వడం ద్వారా మీరు independent contractor గా పని చేస్తారు. Employee కాదు. మీ own hours set చేసుకోవచ్చు.' },
          { title: '2. Earnings & Payouts', content: 'Ride completion కి fare calculate చేయబడుతుంది. Vegam 20% platform fee deduct చేస్తుంది. Remaining 80% weekly పేమెంట్ గా మీ bank account కి transfer అవుతుంది.' },
          { title: '3. Code of Conduct', content: 'Customers తో respectfully treat చేయాలి. Drunk driving strictly prohibited. Helmet తప్పనిసరిగా wear చేయాలి. Vegam branded items ధరించాలి.' },
          { title: '4. Safety', content: 'Traffic rules follow చేయాలి. Customer data confidential గా maintain చేయాలి. Unsafe situations లో ride cancel చేయవచ్చు.' },
          { title: '5. Account Suspension', content: 'Multiple complaints, poor rating (below 3.5), or policy violations వల్ల account suspend చేయబడవచ్చు.' },
        ].map(s => (
          <div key={s.title} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: 24, marginBottom: 12 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#FFD700', marginBottom: 10 }}>{s.title}</div>
            <div style={{ color: '#888', fontSize: 14, lineHeight: 1.8 }}>{s.content}</div>
          </div>
        ))}
        <div style={{ marginTop: 28, textAlign: 'center' }}>
          <Link to="/captain/register" style={{ background: 'linear-gradient(135deg,#FFD700,#FFA500)', borderRadius: 50, padding: '14px 36px', color: '#000', fontWeight: 700, textDecoration: 'none', fontSize: 15 }}>
            Accept & Continue →
          </Link>
        </div>
      </div>
    </div>
  );
}