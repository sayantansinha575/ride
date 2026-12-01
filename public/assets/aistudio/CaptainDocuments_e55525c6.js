import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:5000';

export default function CaptainDocuments() {
  const [docs, setDocs] = useState(null);
  const token = localStorage.getItem('vegam_token');

  useEffect(() => {
    axios.get(`${API}/api/captain/profile`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (r.data.success) setDocs(r.data.captain); })
      .catch(() => {});
  }, []);

  const DOC_LIST = [
    { key: 'licensePhoto', label: 'Driving License', icon: '🪪' },
    { key: 'aadharPhoto', label: 'Aadhar Card', icon: '🆔' },
    { key: 'vehiclePhoto', label: 'Vehicle Photo', icon: '📸' },
    { key: 'rcPhoto', label: 'RC Certificate', icon: '📄' },
    { key: 'profilePhoto', label: 'Profile Photo', icon: '🤳' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif', paddingBottom: 40 }}>
      <div style={{ background: '#111', borderBottom: '1px solid rgba(255,215,0,0.1)', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <Link to="/captain/dashboard" style={{ color: '#555', textDecoration: 'none', fontSize: 20 }}>←</Link>
        <div style={{ fontWeight: 700, fontSize: 18 }}>My Documents</div>
      </div>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '24px 16px' }}>
        {/* Verification status */}
        <div style={{ background: docs?.status === 'approved' ? 'rgba(74,222,128,0.08)' : 'rgba(250,204,21,0.08)', border: `1px solid ${docs?.status === 'approved' ? 'rgba(74,222,128,0.25)' : 'rgba(250,204,21,0.25)'}`, borderRadius: 14, padding: '16px 20px', marginBottom: 24 }}>
          <div style={{ fontWeight: 700, color: docs?.status === 'approved' ? '#4ade80' : '#facc15', fontSize: 15 }}>
            {docs?.status === 'approved' ? '✅ Documents Verified' : '⏳ Documents Under Review'}
          </div>
          <div style={{ color: '#888', fontSize: 13, marginTop: 4 }}>
            {docs?.status === 'approved' ? 'All documents verified. You can accept rides.' : 'Admin 24–48 hrs లో verify చేస్తారు.'}
          </div>
        </div>

        {/* Documents list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {DOC_LIST.map(doc => (
            <div key={doc.key} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ fontSize: 28 }}>{doc.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{doc.label}</div>
                <div style={{ color: docs?.[doc.key] ? '#4ade80' : '#666', fontSize: 12, marginTop: 3 }}>
                  {docs?.[doc.key] ? '✓ Uploaded' : 'Not uploaded'}
                </div>
              </div>
              {docs?.[doc.key] && (
                <a href={docs[doc.key]} target="_blank" rel="noreferrer" style={{ color: '#FFD700', fontSize: 12, textDecoration: 'none', border: '1px solid rgba(255,215,0,0.25)', borderRadius: 8, padding: '5px 12px' }}>View</a>
              )}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 24, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '14px 16px', color: '#555', fontSize: 13, lineHeight: 1.7 }}>
          Documents update చేయాలంటే support కి contact చెయ్యి: support@vegam.app
        </div>
      </div>
    </div>
  );
}