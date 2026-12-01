import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

export default function CaptainLandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />

      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '80px 20px 60px', background: 'radial-gradient(ellipse at center top, rgba(255,215,0,0.08) 0%, transparent 60%)' }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>🏍️</div>
        <h1 style={{ fontSize: 48, fontWeight: 900, marginBottom: 16, lineHeight: 1.2 }}>
          Vegam తో <span style={{ color: '#FFD700' }}>Earn చెయ్యి</span>
        </h1>
        <p style={{ color: '#888', fontSize: 18, maxWidth: 520, margin: '0 auto 36px', lineHeight: 1.7 }}>
          మీ bike/auto/cab తో రోజూ ₹800–₹2000+ earn చెయ్యవచ్చు. Registration free. Work your own hours.
        </p>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/captain/register" style={{ background: 'linear-gradient(135deg,#FFD700,#FFA500)', borderRadius: 50, padding: '16px 36px', color: '#000', fontWeight: 800, fontSize: 16, textDecoration: 'none', boxShadow: '0 4px 20px rgba(255,215,0,0.35)' }}>
            Register as Captain →
          </Link>
          <Link to="/captain/login" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 50, padding: '16px 36px', color: '#fff', fontWeight: 600, fontSize: 16, textDecoration: 'none' }}>
            Already registered? Login
          </Link>
        </div>
      </div>

      {/* Earnings */}
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 20px 60px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 56 }}>
          {[
            { icon: '💰', val: '₹800–₹2000', label: 'Daily Earnings', sub: 'Average captain income' },
            { icon: '⏰', val: 'Flexible', label: 'Work Hours', sub: 'Your schedule, your choice' },
            { icon: '🚀', val: '24 hrs', label: 'Fast Onboarding', sub: 'Register & start earning' },
          ].map(s => (
            <div key={s.label} style={{ background: 'linear-gradient(135deg,rgba(255,215,0,0.08),rgba(255,165,0,0.04))', border: '1px solid rgba(255,215,0,0.15)', borderRadius: 18, padding: '28px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>{s.icon}</div>
              <div style={{ color: '#FFD700', fontSize: 24, fontWeight: 800, marginBottom: 6 }}>{s.val}</div>
              <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 6 }}>{s.label}</div>
              <div style={{ color: '#666', fontSize: 13 }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* How it works */}
        <h2 style={{ fontSize: 32, fontWeight: 800, textAlign: 'center', marginBottom: 32 }}>How It Works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 56 }}>
          {[
            { step: '01', icon: '📝', title: 'Register', desc: 'Phone number తో register చెయ్యి. Documents upload చెయ్యి.' },
            { step: '02', icon: '✅', title: 'Get Approved', desc: 'Admin 24–48 hrs లో documents verify చేస్తారు.' },
            { step: '03', icon: '🟢', title: 'Go Online', desc: 'App లో online అవ్వు. Ride requests automatically వస్తాయి.' },
            { step: '04', icon: '💰', title: 'Earn Daily', desc: 'Rides complete చెయ్యి. Daily payout account కి.' },
          ].map(s => (
            <div key={s.step} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '24px 18px', textAlign: 'center' }}>
              <div style={{ color: 'rgba(255,215,0,0.3)', fontSize: 28, fontWeight: 900, marginBottom: 8 }}>{s.step}</div>
              <div style={{ fontSize: 28, marginBottom: 10 }}>{s.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>{s.title}</div>
              <div style={{ color: '#666', fontSize: 12, lineHeight: 1.7 }}>{s.desc}</div>
            </div>
          ))}
        </div>

        {/* Requirements */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 48 }}>
          <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 18, padding: 28 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, color: '#FFD700' }}>✅ Requirements</h3>
            {['Valid Driving License', 'Aadhar Card', 'Vehicle Registration (RC)', 'Smartphone', 'Age 18–55', 'Vehicle in good condition'].map(r => (
              <div key={r} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', color: '#888', fontSize: 14 }}>
                <span style={{ color: '#4ade80' }}>✓</span>{r}
              </div>
            ))}
          </div>
          <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 18, padding: 28 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, color: '#FFD700' }}>🎁 Benefits</h3>
            {['Weekly earnings guarantee', 'Accident insurance', 'Free helmet (Bike captains)', 'Fuel incentives', 'Referral bonus', '24/7 captain support'].map(b => (
              <div key={b} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', color: '#888', fontSize: 14 }}>
                <span style={{ color: '#FFD700' }}>★</span>{b}
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center', background: 'linear-gradient(135deg,rgba(255,215,0,0.08),rgba(255,165,0,0.04))', border: '1px solid rgba(255,215,0,0.2)', borderRadius: 24, padding: '48px 24px' }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🚀</div>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>Ready to Start Earning?</h2>
          <p style={{ color: '#888', fontSize: 15, marginBottom: 28 }}>5 నిమిషాల్లో register చెయ్యి. Registration free!</p>
          <Link to="/captain/register" style={{ background: 'linear-gradient(135deg,#FFD700,#FFA500)', borderRadius: 50, padding: '16px 40px', color: '#000', fontWeight: 800, fontSize: 16, textDecoration: 'none' }}>
            Register Now — Free →
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}