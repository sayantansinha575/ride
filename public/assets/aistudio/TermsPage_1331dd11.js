import React from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

export default function TermsPage() {
  const sections = [
    { title: '1. Acceptance of Terms', content: 'Vegam platform use చేయడం ద్వారా మీరు ఈ Terms of Service కి agree అవుతున్నారు. మీకు agree కాకపోతే platform use చేయకండి.' },
    { title: '2. Services', content: 'Vegam ఒక technology platform — ఇది customers మరియు captains (drivers/partners) ని connect చేస్తుంది. Vegam directly transportation services provide చేయదు.' },
    { title: '3. User Accounts', content: 'Account create చేయడానికి valid Indian phone number అవసరం. Account details accurate గా maintain చెయ్యాలి. Account sharing చేయకూడదు.' },
    { title: '4. Bookings & Payments', content: 'Booking confirm అయిన తర్వాత fare calculate చేయబడుతుంది. Cancellation policy కి follow అవ్వాలి. Payments secure gateway ద్వారా process అవుతాయి.' },
    { title: '5. Safety', content: 'Safety guidelines follow చేయాలి. Illegal activities కి platform use చేయకూడదు. Harassment, abuse strictly prohibited.' },
    { title: '6. Privacy', content: 'మీ personal data Privacy Policy ప్రకారం handle చేయబడుతుంది. Ride data tracking safety కోసం మాత్రమే use చేయబడుతుంది.' },
    { title: '7. Changes to Terms', content: 'Vegam ఎప్పుడైనా terms update చేయవచ్చు. Major changes కి notification send చేయబడుతుంది.' },
  ];
  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '60px 20px' }}>
        <h1 style={{ fontSize: 36, fontWeight: 900, marginBottom: 8 }}>Terms of <span style={{ color: '#FFD700' }}>Service</span></h1>
        <p style={{ color: '#555', fontSize: 14, marginBottom: 48 }}>Last updated: June 2026</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {sections.map(s => (
            <div key={s.title} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '24px' }}>
              <div style={{ fontWeight: 700, fontSize: 16, color: '#FFD700', marginBottom: 10 }}>{s.title}</div>
              <div style={{ color: '#888', fontSize: 14, lineHeight: 1.8 }}>{s.content}</div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}