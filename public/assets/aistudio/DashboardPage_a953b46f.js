import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 20px 60px' }}>

        {/* Welcome */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>Hello, {user?.name || 'Customer'} 👋</h1>
          <p style={{ color: '#555', marginTop: 6, fontSize: 14 }}>Welcome to Vegam Dashboard</p>
        </div>

        {/* Quick actions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14, marginBottom: 32 }}>
          {[
            { to: '/book',    icon: '🚀', title: 'Book a Ride',  sub: 'Bike, Auto, Cab & more' },
            { to: '/history', icon: '📋', title: 'My Rides',     sub: 'View ride history' },
            { to: '/wallet',  icon: '💰', title: 'Wallet',       sub: `Balance: ₹${user?.wallet || 0}` },
            { to: '/support', icon: '🎧', title: 'Support',      sub: 'Help & contact' },
            { to: '/profile', icon: '👤', title: 'Profile',      sub: 'Edit your details' },
          ].map(card => (
            <Link key={card.to} to={card.to} style={{
              background: '#111', border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 16, padding: 22, textDecoration: 'none', display: 'block',
              transition: 'border-color 0.2s',
            }}>
              <div style={{ fontSize: 30, marginBottom: 10 }}>{card.icon}</div>
              <div style={{ color: '#fff', fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{card.title}</div>
              <div style={{ color: '#555', fontSize: 13 }}>{card.sub}</div>
            </Link>
          ))}
        </div>

        {/* Profile summary */}
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
          <div style={{ color: '#FFD700', fontWeight: 700, marginBottom: 16, fontSize: 15 }}>My Profile</div>
          {[
            { label: 'Name',         val: user?.name },
            { label: 'Phone',        val: user?.phone },
            { label: 'Referral Code',val: user?.referralCode },
            { label: 'Total Rides',  val: user?.totalRides || 0 },
          ].map(row => (
            <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <span style={{ color: '#555', fontSize: 14 }}>{row.label}</span>
              <span style={{ color: '#ccc', fontSize: 14 }}>{row.val}</span>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}