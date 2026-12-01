import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

const SERVICES = [
  { icon: '🏍️', name: 'Bike Taxi', desc: 'City లో fast & affordable bike rides. Traffic avoid చేసి quickly reach అవ్వు.', base: 15, perKm: 8, min: 25, features: ['Fastest in traffic', 'Helmet provided', 'Track in real-time'] },
  { icon: '🛺', name: 'Auto Rickshaw', desc: 'Comfortable 3-wheeler rides. Family trips కి perfect.', base: 20, perKm: 12, min: 30, features: ['3-seater comfort', 'Affordable fare', 'City coverage'] },
  { icon: '🚗', name: 'Cab Economy', desc: 'AC car rides for comfort. Long distance కి ideal.', base: 40, perKm: 14, min: 60, features: ['AC comfortable', 'Sedan/Hatchback', 'Long trips'] },
  { icon: '🚚', name: 'Home Shifting', desc: 'Complete home moving service. Packing से delivery तक.', base: 800, perKm: 25, min: 1000, features: ['Loading help', 'Safe transport', 'Door-to-door'] },
  { icon: '📦', name: 'Parcel Delivery', desc: 'Documents, packages — anything deliver. Same day service.', base: 30, perKm: 9, min: 40, features: ['Same city delivery', 'Real-time tracking', 'Proof of delivery'] },
  { icon: '👷', name: 'Labour Help', desc: 'Construction, cleaning, shifting కి skilled workers.', base: 200, perKm: 0, min: 200, features: ['Verified workers', 'Hourly/Daily hire', 'All tasks'] },
];

export default function ServicesPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '60px 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h1 style={{ fontSize: 40, fontWeight: 900, marginBottom: 12 }}>Our <span style={{ color: '#FFD700' }}>Services</span></h1>
          <p style={{ color: '#555', fontSize: 16 }}>Bike నుండి Truck వరకు — అన్నీ ఒక app లో</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 20 }}>
          {SERVICES.map(s => (
            <div key={s.name} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, overflow: 'hidden' }}>
              <div style={{ padding: '28px 24px 20px' }}>
                <div style={{ fontSize: 40, marginBottom: 14 }}>{s.icon}</div>
                <div style={{ fontWeight: 800, fontSize: 20, marginBottom: 8 }}>{s.name}</div>
                <div style={{ color: '#888', fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>{s.desc}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 20 }}>
                  {s.features.map(f => (
                    <div key={f} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ color: '#FFD700', fontSize: 12 }}>✓</span>
                      <span style={{ color: '#888', fontSize: 13 }}>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ background: 'rgba(255,215,0,0.04)', borderTop: '1px solid rgba(255,255,255,0.05)', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ color: '#FFD700', fontWeight: 700, fontSize: 16 }}>₹{s.min}</span>
                  <span style={{ color: '#555', fontSize: 12 }}> min {s.perKm > 0 ? `• ₹${s.perKm}/km` : '• flat'}</span>
                </div>
                <Link to="/book" style={{ background: 'linear-gradient(135deg,#FFD700,#FFA500)', border: 'none', borderRadius: 50, padding: '9px 20px', color: '#000', fontWeight: 700, fontSize: 13, textDecoration: 'none' }}>Book Now</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}