import React from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

export default function AboutPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '60px 20px' }}>
        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: 'linear-gradient(135deg,#FFD700,#FFA500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 900, color: '#000', margin: '0 auto 24px' }}>వ</div>
          <h1 style={{ fontSize: 44, fontWeight: 900, marginBottom: 16 }}>About <span style={{ color: '#FFD700' }}>Vegam</span></h1>
          <p style={{ color: '#888', fontSize: 17, lineHeight: 1.8, maxWidth: 600, margin: '0 auto' }}>
            India's fastest growing mobility platform — Bike Taxi, Auto, Cab, Home Shifting, Parcel Delivery & Labour Help. All in one app, available 24/7.
          </p>
        </div>

        {/* Mission */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 48 }}>
          {[
            { icon: '🎯', title: 'Our Mission', text: 'India లో affordable, safe, reliable mobility అందరికీ అందుబాటులో తీసుకురావడం. ప్రతి యాత్ర ఒక మంచి experience గా మార్చడం.' },
            { icon: '👁️', title: 'Our Vision', text: 'India నుండి ప్రారంభించి global గా expand అవ్వడం. Captain ల ద్వారా లక్షల కుటుంబాలకు livelihood కల్పించడం.' },
          ].map(c => (
            <div key={c.title} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 28 }}>
              <div style={{ fontSize: 32, marginBottom: 16 }}>{c.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 12, color: '#FFD700' }}>{c.title}</div>
              <div style={{ color: '#888', fontSize: 14, lineHeight: 1.8 }}>{c.text}</div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 48 }}>
          {[
            { val: '6+', label: 'Services' },
            { val: '24/7', label: 'Available' },
            { val: '100%', label: 'Secure' },
            { val: '⭐4.8', label: 'Rated' },
          ].map(s => (
            <div key={s.label} style={{ background: 'linear-gradient(135deg,rgba(255,215,0,0.08),rgba(255,165,0,0.04))', border: '1px solid rgba(255,215,0,0.15)', borderRadius: 16, padding: '24px 16px', textAlign: 'center' }}>
              <div style={{ color: '#FFD700', fontSize: 28, fontWeight: 900 }}>{s.val}</div>
              <div style={{ color: '#888', fontSize: 13, marginTop: 6 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Services */}
        <div>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 24, textAlign: 'center' }}>Our Services</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
            {[
              { icon: '🏍️', name: 'Bike Taxi', desc: 'Fast & affordable rides' },
              { icon: '🛺', name: 'Auto Rickshaw', desc: 'Comfortable city rides' },
              { icon: '🚗', name: 'Cab Economy', desc: 'AC cab anytime' },
              { icon: '🚚', name: 'Home Shifting', desc: 'Doorstep moving service' },
              { icon: '📦', name: 'Parcel Delivery', desc: 'Send anything, anywhere' },
              { icon: '👷', name: 'Labour Help', desc: 'Skilled workers on demand' },
            ].map(s => (
              <div key={s.name} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '20px 16px', textAlign: 'center' }}>
                <div style={{ fontSize: 30, marginBottom: 10 }}>{s.icon}</div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{s.name}</div>
                <div style={{ color: '#555', fontSize: 12 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}