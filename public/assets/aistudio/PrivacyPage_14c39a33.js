import React from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

export default function PrivacyPage() {
  const sections = [
    { title: 'Information We Collect', content: 'Phone number, name, location data (rides కోసం), payment information, device details, app usage patterns collect చేస్తాం.' },
    { title: 'How We Use It', content: 'Ride booking మరియు tracking కోసం, payment processing కోసం, customer support కోసం, safety మరియు fraud prevention కోసం use చేస్తాం.' },
    { title: 'Location Data', content: 'Active ride లో మీ location real-time లో track చేయబడుతుంది. This data captain కి route కోసం show అవుతుంది. Ride complete అయిన తర్వాత location tracking stop అవుతుంది.' },
    { title: 'Data Sharing', content: 'మీ data third parties కి sell చేయము. Captain కి ride completion కి అవసరమైన minimum data share చేయబడుతుంది. Legal requirements మేరకు authorities కి provide చేయవచ్చు.' },
    { title: 'Data Security', content: 'Industry standard encryption use చేస్తాం. Regular security audits నిర్వహిస్తాం. Data breach జరిగితే 72 గంటల్లో notify చేస్తాం.' },
    { title: 'Your Rights', content: 'మీ data access, correct, delete చేయమని request చేయవచ్చు. Account delete చేయడానికి support కి contact చెయ్యండి. Data portability request చేయవచ్చు.' },
  ];
  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '60px 20px' }}>
        <h1 style={{ fontSize: 36, fontWeight: 900, marginBottom: 8 }}>Privacy <span style={{ color: '#FFD700' }}>Policy</span></h1>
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