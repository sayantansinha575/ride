import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const API = 'http://localhost:5000';

const STEPS = ['Personal Info', 'Vehicle Details', 'Documents', 'Review & Submit'];

const VEHICLE_TYPES = [
  { id: 'bike', icon: '🏍️', label: 'Bike' },
  { id: 'auto', icon: '🛺', label: 'Auto' },
  { id: 'cab',  icon: '🚗', label: 'Cab' },
  { id: 'truck',icon: '🚚', label: 'Mini Truck' },
];

export default function CaptainRegisterPage() {
  const { loginCaptain } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '', phone: '', email: '', city: '',
    vehicleType: '', vehicleNumber: '', vehicleModel: '', vehicleYear: '',
    licenseNumber: '', aadharNumber: '',
    profilePhoto: null, licensePhoto: null, aadharPhoto: null, vehiclePhoto: null, rcPhoto: null,
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validateStep = () => {
    if (step === 0) {
      if (!form.name.trim()) return 'Name enter cheyyi';
      if (form.phone.length < 10) return 'Valid phone number enter cheyyi';
      if (!form.city.trim()) return 'City enter cheyyi';
    }
    if (step === 1) {
      if (!form.vehicleType) return 'Vehicle type select cheyyi';
      if (!form.vehicleNumber.trim()) return 'Vehicle number enter cheyyi';
      if (!form.vehicleModel.trim()) return 'Vehicle model enter cheyyi';
    }
    if (step === 2) {
      if (!form.licenseNumber.trim()) return 'License number enter cheyyi';
      if (!form.aadharNumber.trim()) return 'Aadhar number enter cheyyi';
    }
    return null;
  };

  const next = () => {
    const err = validateStep();
    if (err) { setError(err); return; }
    setError('');
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    setLoading(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== undefined) fd.append(k, v);
      });
      const res = await axios.post(`${API}/api/auth/captain/register`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      loginCaptain(res.data.token, res.data.captain);
      navigate('/captain/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif', padding: '0 0 60px' }}>
      {/* Top bar */}
      <div style={{ background: '#111', borderBottom: '1px solid rgba(255,215,0,0.1)', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
        <Link to="/captain/login" style={{ color: '#555', textDecoration: 'none', fontSize: 20 }}>←</Link>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#FFD700' }}>Captain Registration</div>
      </div>

      <div style={{ maxWidth: 560, margin: '0 auto', padding: '32px 20px' }}>

        {/* Steps indicator */}
        <div style={{ display: 'flex', marginBottom: 36, gap: 0 }}>
          {STEPS.map((s, i) => (
            <React.Fragment key={i}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: step > i ? '#FFD700' : step === i ? 'linear-gradient(135deg,#FFD700,#FFA500)' : 'rgba(255,255,255,0.07)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: step >= i ? '#000' : '#444', fontWeight: 700, fontSize: 12,
                }}>{step > i ? '✓' : i + 1}</div>
                <div style={{ fontSize: 10, color: step === i ? '#FFD700' : '#444', marginTop: 5, textAlign: 'center' }}>{s}</div>
              </div>
              {i < STEPS.length - 1 && (
                <div style={{ flex: 2, height: 1, background: step > i ? '#FFD700' : 'rgba(255,255,255,0.07)', marginTop: 14 }} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step 0 — Personal Info */}
        {step === 0 && (
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Personal Information</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Field label="Full Name *" placeholder="Your full name" value={form.name} onChange={v => set('name', v)} />
              <div>
                <label style={lbl}>Phone Number *</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <div style={flagBox}>🇮🇳 +91</div>
                  <input value={form.phone} onChange={e => set('phone', e.target.value.replace(/\D/g,'').slice(0,10))}
                    placeholder="10-digit number" type="tel"
                    style={{ ...inp, flex: 1 }} />
                </div>
              </div>
              <Field label="Email (optional)" placeholder="your@email.com" value={form.email} onChange={v => set('email', v)} type="email" />
              <Field label="City *" placeholder="e.g. Nellore, Hyderabad" value={form.city} onChange={v => set('city', v)} />
            </div>
          </div>
        )}

        {/* Step 1 — Vehicle */}
        {step === 1 && (
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Vehicle Details</h2>
            <div style={{ marginBottom: 20 }}>
              <label style={lbl}>Vehicle Type *</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginTop: 8 }}>
                {VEHICLE_TYPES.map(v => (
                  <div key={v.id} onClick={() => set('vehicleType', v.id)} style={{
                    background: form.vehicleType === v.id ? 'rgba(255,215,0,0.12)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${form.vehicleType === v.id ? '#FFD700' : 'rgba(255,255,255,0.08)'}`,
                    borderRadius: 12, padding: '14px 8px', textAlign: 'center', cursor: 'pointer',
                  }}>
                    <div style={{ fontSize: 24, marginBottom: 6 }}>{v.icon}</div>
                    <div style={{ fontSize: 12, color: form.vehicleType === v.id ? '#FFD700' : '#888', fontWeight: 600 }}>{v.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Field label="Vehicle Number *" placeholder="e.g. AP15AB1234" value={form.vehicleNumber} onChange={v => set('vehicleNumber', v.toUpperCase())} />
              <Field label="Vehicle Model *" placeholder="e.g. Honda Activa, Bajaj Auto" value={form.vehicleModel} onChange={v => set('vehicleModel', v)} />
              <Field label="Year of Manufacture" placeholder="e.g. 2020" value={form.vehicleYear} onChange={v => set('vehicleYear', v)} type="number" />
            </div>
          </div>
        )}

        {/* Step 2 — Documents */}
        {step === 2 && (
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Upload Documents</h2>
            <p style={{ color: '#555', fontSize: 13, marginBottom: 24 }}>Clear photos upload cheyyi. Admin review చేస్తారు.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Field label="Driving License Number *" placeholder="DL number" value={form.licenseNumber} onChange={v => set('licenseNumber', v.toUpperCase())} />
              <Field label="Aadhar Number *" placeholder="12-digit Aadhar" value={form.aadharNumber} onChange={v => set('aadharNumber', v.replace(/\D/g,'').slice(0,12))} />
              <UploadField label="Profile Photo" value={form.profilePhoto} onChange={v => set('profilePhoto', v)} icon="🤳" />
              <UploadField label="Driving License Photo" value={form.licensePhoto} onChange={v => set('licensePhoto', v)} icon="🪪" />
              <UploadField label="Aadhar Card Photo" value={form.aadharPhoto} onChange={v => set('aadharPhoto', v)} icon="🆔" />
              <UploadField label="Vehicle Photo" value={form.vehiclePhoto} onChange={v => set('vehiclePhoto', v)} icon="📸" />
              <UploadField label="RC (Registration Certificate)" value={form.rcPhoto} onChange={v => set('rcPhoto', v)} icon="📄" />
            </div>
          </div>
        )}

        {/* Step 3 — Review */}
        {step === 3 && (
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Review & Submit</h2>
            <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
              {[
                ['Name', form.name], ['Phone', '+91 ' + form.phone],
                ['City', form.city], ['Vehicle Type', form.vehicleType],
                ['Vehicle No.', form.vehicleNumber], ['Model', form.vehicleModel],
                ['License No.', form.licenseNumber], ['Aadhar No.', form.aadharNumber],
              ].map(([k, v]) => v ? (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ color: '#666', fontSize: 13 }}>{k}</span>
                  <span style={{ color: '#ccc', fontSize: 13 }}>{v}</span>
                </div>
              ) : null)}
            </div>
            <div style={{ background: 'rgba(255,215,0,0.06)', border: '1px solid rgba(255,215,0,0.2)', borderRadius: 12, padding: 16, marginBottom: 24, fontSize: 13, color: '#888', lineHeight: 1.7 }}>
              ✅ Submit చేసిన తర్వాత admin documents verify చేస్తారు.<br/>
              Approval తర్వాత rides accept చేయవచ్చు.<br/>
              సాధారణంగా 24–48 గంటలు పడుతుంది.
            </div>
          </div>
        )}

        {error && <div style={{ color: '#ff6b6b', fontSize: 13, marginBottom: 16, padding: '10px 14px', background: 'rgba(255,107,107,0.08)', borderRadius: 10 }}>⚠️ {error}</div>}

        {/* Buttons */}
        <div style={{ display: 'flex', gap: 12, marginTop: 28 }}>
          {step > 0 && (
            <button onClick={() => { setStep(s => s - 1); setError(''); }} style={{
              flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 50, padding: '14px', color: '#888', cursor: 'pointer', fontSize: 15,
            }}>← Back</button>
          )}
          {step < 3 ? (
            <button onClick={next} style={{
              flex: 2, background: 'linear-gradient(135deg,#FFD700,#FFA500)',
              border: 'none', borderRadius: 50, padding: '14px',
              color: '#000', fontWeight: 700, fontSize: 15, cursor: 'pointer',
            }}>Continue →</button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} style={{
              flex: 2, background: loading ? '#333' : 'linear-gradient(135deg,#FFD700,#FFA500)',
              border: 'none', borderRadius: 50, padding: '14px',
              color: '#000', fontWeight: 700, fontSize: 15, cursor: loading ? 'not-allowed' : 'pointer',
            }}>{loading ? '⏳ Submitting...' : '✅ Submit Registration'}</button>
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: 20, color: '#444', fontSize: 13 }}>
          Already registered?{' '}
          <Link to="/captain/login" style={{ color: '#FFD700', textDecoration: 'none' }}>Login here</Link>
        </div>
      </div>
    </div>
  );
}

const lbl = { color: '#888', fontSize: 12, display: 'block', marginBottom: 8, fontWeight: 500 };
const inp = { background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '13px 16px', color: '#fff', fontSize: 14, outline: 'none', width: '100%', boxSizing: 'border-box' };
const flagBox = { background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '13px 14px', color: '#888', fontSize: 14, whiteSpace: 'nowrap' };

function Field({ label, placeholder, value, onChange, type = 'text' }) {
  return (
    <div>
      <label style={lbl}>{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} type={type}
        style={inp} />
    </div>
  );
}

function UploadField({ label, value, onChange, icon }) {
  return (
    <div>
      <label style={lbl}>{icon} {label}</label>
      <label style={{
        display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer',
        background: value ? 'rgba(255,215,0,0.06)' : '#1a1a1a',
        border: `1px dashed ${value ? '#FFD700' : 'rgba(255,255,255,0.12)'}`,
        borderRadius: 10, padding: '14px 16px',
      }}>
        <span style={{ fontSize: 20 }}>{value ? '✅' : '📤'}</span>
        <span style={{ color: value ? '#FFD700' : '#555', fontSize: 13 }}>
          {value ? value.name : 'Click to upload photo'}
        </span>
        <input type="file" accept="image/*" onChange={e => onChange(e.target.files[0])} style={{ display: 'none' }} />
      </label>
    </div>
  );
}