import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import { getCmsSection, getServices } from '../utils/api';

export default function HomePage() {
  const [cms, setCms]           = useState({});
  const [services, setServices] = useState([]);

  useEffect(() => {
    getCmsSection('homepage').then(r => setCms(r.data.data || {})).catch(() => {});
    getServices().then(r => setServices(r.data.data || [])).catch(() => {});
  }, []);

  return (
    <div style={{ background: '#0d0d0d', minHeight: '100vh', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />

      {/* HERO */}
      <section style={{ ...styles.hero, backgroundImage: cms['homepage.hero.backgroundImage'] ? `url(${cms['homepage.hero.backgroundImage']})` : 'linear-gradient(135deg, #0d0d0d 0%, #1a1200 100%)' }}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>{cms['homepage.hero.title'] || 'Your Ride, Your Way'}</h1>
          <p style={styles.heroSub}>{cms['homepage.hero.subtitle'] || 'Bikes, Autos, Cabs, Trucks — All in One App. Worldwide.'}</p>
          <div style={styles.heroBtns}>
            <Link to="/book"    style={styles.btnGold}>Book a Ride</Link>
            <Link to="/captain" style={styles.btnOutline}>Become a Captain</Link>
          </div>
          <div style={styles.appLinks}>
            {cms['homepage.appDownload.playStoreLink'] && (
              <a href={cms['homepage.appDownload.playStoreLink']} target="_blank" rel="noreferrer" style={styles.appBtn}>▶ Google Play</a>
            )}
            {cms['homepage.appDownload.appStoreLink'] && (
              <a href={cms['homepage.appDownload.appStoreLink']} target="_blank" rel="noreferrer" style={styles.appBtn}> App Store</a>
            )}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section style={styles.statsBar}>
        <div style={styles.stat}><div style={styles.statNum}>{cms['homepage.stats.totalRides']     || '10,000+'}</div><div style={styles.statLabel}>Rides Completed</div></div>
        <div style={styles.stat}><div style={styles.statNum}>{cms['homepage.stats.totalCaptains']  || '500+'}</div><div style={styles.statLabel}>Captains</div></div>
        <div style={styles.stat}><div style={styles.statNum}>{cms['homepage.stats.citiesServed']   || '20+'}</div><div style={styles.statLabel}>Cities</div></div>
        <div style={styles.stat}><div style={styles.statNum}>4.8★</div><div style={styles.statLabel}>Average Rating</div></div>
      </section>

      {/* SERVICES */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Our Services</h2>
        <p style={styles.sectionSub}>From a quick bike ride to full home shifting — we have it all</p>
        <div style={styles.servicesGrid}>
          {services.map(svc => (
            <Link to="/book" key={svc._id} style={styles.serviceCard}>
              <div style={styles.serviceIcon}>{getIcon(svc.vehicleType)}</div>
              <div style={styles.serviceName}>{svc.name}</div>
              <div style={styles.serviceDesc}>{svc.description}</div>
              <div style={styles.serviceFare}>From ₹{svc.pricing?.minimumFare || 0}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ ...styles.section, background: '#111', borderRadius: 24, margin: '0 24px', padding: '60px 40px' }}>
        <h2 style={styles.sectionTitle}>How It Works</h2>
        <div style={styles.stepsGrid}>
          {[
            { step: '01', title: 'Choose Service', desc: 'Pick from bike, auto, cab, truck, labour and more' },
            { step: '02', title: 'Book Instantly', desc: 'Enter pickup & drop, get instant fare estimate' },
            { step: '03', title: 'Get Matched', desc: 'Nearest captain accepts your ride in seconds' },
            { step: '04', title: 'Track & Pay', desc: 'Live GPS tracking, pay by cash, UPI or wallet' },
          ].map(s => (
            <div key={s.step} style={styles.step}>
              <div style={styles.stepNum}>{s.step}</div>
              <div style={styles.stepTitle}>{s.title}</div>
              <div style={styles.stepDesc}>{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CAPTAIN CTA */}
      <section style={styles.captainCta}>
        <h2 style={styles.ctaTitle}>Earn with Vegam</h2>
        <p style={styles.ctaSub}>Join thousands of captains earning daily. Bike, auto, cab, truck or labour — all welcome.</p>
        <Link to="/captain/register" style={styles.btnGold}>Join as Captain →</Link>
      </section>

      <Footer />
    </div>
  );
}

function getIcon(type) {
  const icons = { bike: '🏍️', auto: '🛺', erickshaw: '⚡', cycle: '🚲', sedan: '🚗', suv: '🚙', mini_truck: '🚛', tempo: '🚚', truck: '🚛', labour: '👷' };
  return icons[type] || '🚗';
}

const styles = {
  hero:        { minHeight: '85vh', display: 'flex', alignItems: 'center', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' },
  heroContent: { maxWidth: 700, margin: '0 auto', padding: '80px 24px', textAlign: 'center' },
  heroTitle:   { fontSize: 'clamp(36px, 6vw, 72px)', fontWeight: 800, lineHeight: 1.1, background: 'linear-gradient(135deg, #FFD700, #FFA500)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 20 },
  heroSub:     { fontSize: 20, color: '#aaa', marginBottom: 40, lineHeight: 1.6 },
  heroBtns:    { display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 24 },
  btnGold:     { background: 'linear-gradient(135deg, #FFD700, #FFA500)', color: '#000', padding: '14px 32px', borderRadius: 50, fontWeight: 700, fontSize: 16, textDecoration: 'none' },
  btnOutline:  { border: '2px solid #FFD700', color: '#FFD700', padding: '14px 32px', borderRadius: 50, fontWeight: 600, fontSize: 16, textDecoration: 'none' },
  appLinks:    { display: 'flex', gap: 16, justifyContent: 'center' },
  appBtn:      { background: '#1a1a1a', border: '1px solid #333', color: '#ccc', padding: '10px 20px', borderRadius: 8, textDecoration: 'none', fontSize: 14 },
  statsBar:    { maxWidth: 1200, margin: '0 auto', padding: '40px 24px', display: 'flex', justifyContent: 'center', gap: 60, flexWrap: 'wrap' },
  stat:        { textAlign: 'center' },
  statNum:     { fontSize: 40, fontWeight: 800, color: '#FFD700' },
  statLabel:   { fontSize: 13, color: '#666', marginTop: 4 },
  section:     { maxWidth: 1200, margin: '80px auto 0', padding: '0 24px' },
  sectionTitle:{ fontSize: 36, fontWeight: 700, textAlign: 'center', marginBottom: 12, color: '#fff' },
  sectionSub:  { textAlign: 'center', color: '#666', marginBottom: 48, fontSize: 16 },
  servicesGrid:{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 20 },
  serviceCard: { background: '#111', border: '1px solid #222', borderRadius: 16, padding: 24, textDecoration: 'none', transition: 'border-color 0.2s', display: 'block' },
  serviceIcon: { fontSize: 36, marginBottom: 12 },
  serviceName: { color: '#fff', fontWeight: 600, fontSize: 16, marginBottom: 6 },
  serviceDesc: { color: '#666', fontSize: 13, marginBottom: 12, lineHeight: 1.5 },
  serviceFare: { color: '#FFD700', fontSize: 13, fontWeight: 600 },
  stepsGrid:   { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32 },
  step:        { textAlign: 'center' },
  stepNum:     { fontSize: 48, fontWeight: 800, color: '#FFD700', opacity: 0.3, marginBottom: 8 },
  stepTitle:   { color: '#fff', fontWeight: 600, fontSize: 18, marginBottom: 8 },
  stepDesc:    { color: '#666', fontSize: 14, lineHeight: 1.6 },
  captainCta:  { textAlign: 'center', padding: '100px 24px', maxWidth: 700, margin: '0 auto' },
  ctaTitle:    { fontSize: 40, fontWeight: 800, marginBottom: 16, color: '#fff' },
  ctaSub:      { color: '#666', fontSize: 17, marginBottom: 32, lineHeight: 1.6 },
};
