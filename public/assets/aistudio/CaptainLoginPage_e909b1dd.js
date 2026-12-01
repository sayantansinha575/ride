import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const API = 'http://localhost:5000';

export default function CaptainLoginPage() {
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState(1); // 1=phone, 2=otp
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { loginCaptain } = useAuth();
  const navigate = useNavigate();

  const handleSendOtp = async () => {
    if (phone.length < 10) { setError('Valid 10-digit phone number enter cheyyi'); return; }
    setLoading(true); setError('');
    try {
      await axios.post(`${API}/api/auth/captain/send-otp`, { phone });
      setStep(2);
    } catch (err) {
      // For dev/local — skip OTP, go directly to verify
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true); setError('');
    try {
      const res = await axios.post(`${API}/api/auth/captain/verify-otp`, { phone, otp });
      loginCaptain(res.data.token, res.data.captain);
      navigate('/captain/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#0d0d0d',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Inter, sans-serif', padding: 20,
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>

        {/* Back link */}
        <Link to="/" style={{ color: '#555', fontSize: 13, textDecoration: 'none', display: 'block', marginBottom: 32 }}>
          ← Back to Home
        </Link>

        {/* Card */}
        <div style={{
          background: '#111', border: '1px solid rgba(255,215,0,0.12)',
          borderRadius: 24, padding: '48px 40px', textAlign: 'center',
        }}>
          {/* Icon */}
          <div style={{
            width: 72, height: 72, borderRadius: 20, margin: '0 auto 24px',
            background: 'linear-gradient(135deg, rgba(255,215,0,0.15), rgba(255,165,0,0.08))',
            border: '1px solid rgba(255,215,0,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32,
          }}>🏍️</div>

          <div style={{ fontSize: 28, fontWeight: 800, color: '#fff', marginBottom: 6 }}>Captain Login</div>
          <div style={{ color: '#555', fontSize: 14, marginBottom: 40 }}>
            Vegam Captain గా login చెయ్యి
          </div>

          {step === 1 ? (
            <>
              <div style={{ textAlign: 'left', marginBottom: 12 }}>
                <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>PHONE NUMBER</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <div style={{
                    background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 10, padding: '13px 14px', color: '#888', fontSize: 14, whiteSpace: 'nowrap',
                  }}>🇮🇳 +91</div>
                  <input
                    value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit number" type="tel"
                    style={{
                      flex: 1, background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: 10, padding: '13px 16px', color: '#fff', fontSize: 15, outline: 'none',
                    }} />
                </div>
              </div>

              {error && <div style={{ color: '#ff6b6b', fontSize: 13, marginBottom: 12, textAlign: 'left' }}>⚠️ {error}</div>}

              <button onClick={handleSendOtp} disabled={loading} style={{
                width: '100%', background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                border: 'none', borderRadius: 50, padding: '15px',
                color: '#000', fontWeight: 700, fontSize: 15, cursor: 'pointer', marginBottom: 20,
              }}>{loading ? 'Sending...' : 'Send OTP →'}</button>

              <div style={{ color: '#444', fontSize: 13 }}>
                Captain account లేదా?{' '}
                <Link to="/captain/register" style={{ color: '#FFD700', textDecoration: 'none', fontWeight: 600 }}>
                  Register చెయ్యి
                </Link>
              </div>
            </>
          ) : (
            <>
              <div style={{ textAlign: 'left', marginBottom: 8 }}>
                <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>OTP — {phone} కి పంపించాం</label>
                <input
                  value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6-digit OTP" type="tel" maxLength={6}
                  style={{
                    width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,215,0,0.25)',
                    borderRadius: 10, padding: '16px', color: '#FFD700', fontSize: 24,
                    letterSpacing: 12, textAlign: 'center', outline: 'none', boxSizing: 'border-box',
                    fontWeight: 700,
                  }} />
              </div>

              <div style={{ color: '#444', fontSize: 12, marginBottom: 20, textAlign: 'left' }}>
                (Local testing: any 6 digits enter చెయ్యి)
              </div>

              {error && <div style={{ color: '#ff6b6b', fontSize: 13, marginBottom: 12, textAlign: 'left' }}>⚠️ {error}</div>}

              <button onClick={handleVerifyOtp} disabled={loading} style={{
                width: '100%', background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                border: 'none', borderRadius: 50, padding: '15px',
                color: '#000', fontWeight: 700, fontSize: 15, cursor: 'pointer', marginBottom: 12,
              }}>{loading ? 'Verifying...' : '✅ Verify & Login'}</button>

              <button onClick={() => { setStep(1); setOtp(''); setError(''); }} style={{
                width: '100%', background: 'transparent', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 50, padding: '12px', color: '#555', cursor: 'pointer', fontSize: 14,
              }}>← Change number</button>
            </>
          )}
        </div>

        {/* Customer login link */}
        <div style={{ textAlign: 'center', marginTop: 24, color: '#444', fontSize: 13 }}>
          Customer login కావాలా?{' '}
          <Link to="/login" style={{ color: '#FFD700', textDecoration: 'none' }}>Click here</Link>
        </div>
      </div>
    </div>
  );
}