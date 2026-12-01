import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer style={{
      background: '#080808', borderTop: '1px solid rgba(255,215,0,0.1)',
      color: '#fff', padding: '56px 24px 28px',
      fontFamily: 'Inter, sans-serif',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 40, marginBottom: 48,
        }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{
                width: 38, height: 38, borderRadius: 10,
                background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18, fontWeight: 900, color: '#000',
              }}>వ</div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#fff' }}>Vegam</div>
                <div style={{ fontSize: 9, color: '#FFD700', letterSpacing: 2 }}>RIDE · DELIVER · MOVE</div>
              </div>
            </div>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, lineHeight: 1.8, margin: '0 0 20px' }}>
              India's fastest growing mobility platform. Bike, Auto, Cab, Parcel & more — all in one app.
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              {['📘', '🐦', '📸', '▶️'].map((icon, i) => (
                <a key={i} href="#" style={{
                  width: 34, height: 34, borderRadius: 8,
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, textDecoration: 'none',
                }}>{icon}</a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 style={{ color: '#FFD700', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 20, fontWeight: 700 }}>Services</h4>
            {['Bike Taxi', 'Auto Rickshaw', 'Cab Economy', 'Home Shifting', 'Parcel Delivery', 'Labour Help'].map(s => (
              <Link key={s} to="/book" style={{
                display: 'block', color: 'rgba(255,255,255,0.45)', fontSize: 13,
                textDecoration: 'none', marginBottom: 10,
              }}>→ {s}</Link>
            ))}
          </div>

          {/* Company */}
          <div>
            <h4 style={{ color: '#FFD700', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 20, fontWeight: 700 }}>Company</h4>
            {[
              { to: '/about', label: 'About Us' },
              { to: '/captain', label: 'Become a Captain' },
              { to: '/contact', label: 'Contact Us' },
              { to: '/help', label: 'Help Center' },
              { to: '/terms', label: 'Terms of Service' },
              { to: '/privacy', label: 'Privacy Policy' },
            ].map(item => (
              <Link key={item.to} to={item.to} style={{
                display: 'block', color: 'rgba(255,255,255,0.45)', fontSize: 13,
                textDecoration: 'none', marginBottom: 10,
              }}>{item.label}</Link>
            ))}
          </div>

          {/* Contact + App */}
          <div>
            <h4 style={{ color: '#FFD700', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 20, fontWeight: 700 }}>Contact</h4>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 13, lineHeight: 2.2 }}>
              <div>📧 support@vegam.app</div>
              <div>📞 +91 99999 99999</div>
              <div>📍 Nellore, Andhra Pradesh</div>
            </div>
            <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { icon: '▶️', store: 'Google Play', sub: 'Coming Soon' },
                { icon: '🍎', store: 'App Store', sub: 'Coming Soon' },
              ].map(b => (
                <div key={b.store} style={{
                  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 10, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <span style={{ fontSize: 22 }}>{b.icon}</span>
                  <div>
                    <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>{b.sub}</div>
                    <div style={{ fontWeight: 700, color: '#fff', fontSize: 13 }}>{b.store}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 24,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12,
        }}>
          <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: 13, margin: 0 }}>
            © {year} Vegam Mobility. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: 20 }}>
            {[{ to: '/terms', l: 'Terms' }, { to: '/privacy', l: 'Privacy' }, { to: '/help', l: 'Help' }].map(i => (
              <Link key={i.to} to={i.to} style={{ color: 'rgba(255,255,255,0.25)', fontSize: 13, textDecoration: 'none' }}>{i.l}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}