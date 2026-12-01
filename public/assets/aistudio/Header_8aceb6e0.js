 
import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const API = 'http://localhost:5000';

export default function Header() {
  const { user, captain, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/'); };

  const isCaptainPage = location.pathname.startsWith('/captain');

  return (
    <>
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        background: scrolled ? 'rgba(10,10,10,0.98)' : 'rgba(13,13,13,0.92)',
        backdropFilter: 'blur(16px)',
        borderBottom: scrolled ? '1px solid rgba(255,215,0,0.15)' : '1px solid transparent',
        transition: 'all 0.3s ease',
        padding: '0 24px',
        fontFamily: 'Inter, sans-serif',
      }}>
        <div style={{
          maxWidth: 1200, margin: '0 auto',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          height: 64,
        }}>
          {/* Logo */}
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #FFD700, #FFA500)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, fontWeight: 900, color: '#000',
              boxShadow: '0 2px 12px rgba(255,215,0,0.35)',
            }}>వ</div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#fff', lineHeight: 1.1 }}>Vegam</div>
              <div style={{ fontSize: 9, color: '#FFD700', letterSpacing: 2, textTransform: 'uppercase', opacity: 0.8 }}>Ride · Deliver · Move</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 4 }} className="vg-desktop-nav">
            <NavLink to="/" label="Home" active={location.pathname === '/'} />
            <NavLink to="/services" label="Services" active={location.pathname === '/services'} />
            <NavLink to="/about" label="About" active={location.pathname === '/about'} />
            <NavLink to="/contact" label="Contact" active={location.pathname === '/contact'} />

            {/* Book a Ride button */}
            {!isCaptainPage && (
              <Link to="/book" style={{
                marginLeft: 8,
                background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                border: 'none', borderRadius: 50, padding: '8px 20px',
                color: '#000', fontWeight: 700, fontSize: 13, textDecoration: 'none',
                boxShadow: '0 2px 12px rgba(255,215,0,0.3)',
              }}>🚀 Book a Ride</Link>
            )}

            {/* Captain CTA */}
            {!captain && (
              <Link to="/captain/login" style={{
                marginLeft: 4,
                background: 'rgba(255,215,0,0.08)', border: '1px solid rgba(255,215,0,0.25)',
                borderRadius: 50, padding: '7px 16px',
                color: '#FFD700', fontWeight: 600, fontSize: 13, textDecoration: 'none',
              }}>🏍️ Captain</Link>
            )}

            {/* Auth section */}
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8 }}>
                <Link to="/dashboard" style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 50, padding: '7px 16px', textDecoration: 'none', color: '#fff', fontSize: 13,
                }}>
                  👤 {user.name?.split(' ')[0] || 'Dashboard'}
                </Link>
                <button onClick={handleLogout} style={{
                  background: 'transparent', border: '1px solid rgba(255,60,60,0.3)',
                  borderRadius: 50, padding: '7px 14px', color: '#ff6b6b', cursor: 'pointer', fontSize: 12,
                }}>Logout</button>
              </div>
            ) : captain ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8 }}>
                <Link to="/captain/dashboard" style={{
                  background: 'rgba(255,215,0,0.1)', border: '1px solid rgba(255,215,0,0.3)',
                  borderRadius: 50, padding: '7px 16px', textDecoration: 'none', color: '#FFD700', fontSize: 13, fontWeight: 600,
                }}>🏍️ {captain.name?.split(' ')[0]}</Link>
                <button onClick={handleLogout} style={{
                  background: 'transparent', border: '1px solid rgba(255,60,60,0.3)',
                  borderRadius: 50, padding: '7px 14px', color: '#ff6b6b', cursor: 'pointer', fontSize: 12,
                }}>Logout</button>
              </div>
            ) : (
              <Link to="/login" style={{
                marginLeft: 8,
                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: 50, padding: '8px 20px',
                color: '#fff', fontWeight: 600, fontSize: 13, textDecoration: 'none',
              }}>Login</Link>
            )}
          </nav>

          {/* Hamburger */}
          <button onClick={() => setMenuOpen(o => !o)} className="vg-hamburger" style={{
            background: 'none', border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 8, padding: '8px 12px', cursor: 'pointer', color: '#fff', fontSize: 16,
          }}>{menuOpen ? '✕' : '☰'}</button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div style={{
            background: '#0d0d0d', borderTop: '1px solid rgba(255,215,0,0.1)',
            padding: '16px 24px 28px',
          }}>
            {[
              { to: '/', label: '🏠 Home' },
              { to: '/services', label: '🚗 Services' },
              { to: '/about', label: 'ℹ️ About' },
              { to: '/contact', label: '📞 Contact' },
              { to: '/book', label: '🚀 Book a Ride' },
              { to: '/captain/login', label: '🏍️ Captain Login' },
            ].map(item => (
              <Link key={item.to} to={item.to} style={{
                display: 'block', padding: '13px 0', color: '#ccc', textDecoration: 'none',
                borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: 15,
              }}>{item.label}</Link>
            ))}
            {user ? (
              <>
                <Link to="/dashboard" style={{ display: 'block', padding: '13px 0', color: '#FFD700', textDecoration: 'none', fontSize: 15 }}>
                  👤 My Dashboard
                </Link>
                <button onClick={handleLogout} style={{
                  marginTop: 12, width: '100%', background: 'rgba(255,60,60,0.1)',
                  border: '1px solid rgba(255,60,60,0.3)', borderRadius: 10,
                  padding: '12px', color: '#ff6b6b', cursor: 'pointer', fontSize: 14,
                }}>Logout</button>
              </>
            ) : (
              <Link to="/login" style={{
                display: 'block', marginTop: 16, textAlign: 'center',
                background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                borderRadius: 12, padding: '13px', color: '#000', fontWeight: 700, textDecoration: 'none', fontSize: 15,
              }}>Login / Sign Up</Link>
            )}
          </div>
        )}
      </header>

      {/* Spacer so content doesn't hide under fixed header */}
      <div style={{ height: 64 }} />

      <style>{`
        @media (max-width: 768px) { .vg-desktop-nav { display: none !important; } .vg-hamburger { display: flex !important; } }
        @media (min-width: 769px) { .vg-hamburger { display: none !important; } }
      `}</style>
    </>
  );
}

function NavLink({ to, label, active }) {
  return (
    <Link to={to} style={{
      padding: '7px 14px', color: active ? '#FFD700' : 'rgba(255,255,255,0.65)',
      fontWeight: active ? 700 : 400, fontSize: 14, textDecoration: 'none',
      borderBottom: active ? '2px solid #FFD700' : '2px solid transparent',
      transition: 'all 0.2s',
    }}>{label}</Link>
  );
}