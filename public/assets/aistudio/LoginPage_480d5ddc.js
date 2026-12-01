import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (phone.length < 10) { setError('Valid phone number enter cheyyi'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('http://localhost:5000/api/auth/user/verify-otp', { phone, name });
      loginUser(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.logo}>Vegam</div>
        <div style={S.sub}>వేగం — Customer Login</div>
        <form onSubmit={handleLogin} style={S.form}>
          <div style={S.label}>Phone Number</div>
          <div style={S.phoneRow}>
            <span style={S.flag}>🇮🇳 +91</span>
            <input value={phone} onChange={e => setPhone(e.target.value)} maxLength={10}
              placeholder="10 digit number" style={S.input} type="tel" />
          </div>
          <div style={S.label}>Name (new users only)</div>
          <input value={name} onChange={e => setName(e.target.value)}
            placeholder="Your name" style={S.input} />
          {error && <div style={S.error}>{error}</div>}
          <button type="submit" disabled={loading} style={S.btn}>
            {loading ? 'Logging in...' : 'Login →'}
          </button>
        </form>
        <div style={S.note}>New user? Name fill cheyyi — automatic account create avutundi.</div>
      </div>
    </div>
  );
}

const S = {
  page:    { minHeight:'100vh', background:'#0d0d0d', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Inter,sans-serif' },
  card:    { background:'#111', border:'1px solid #222', borderRadius:20, padding:'48px 40px', width:380, textAlign:'center' },
  logo:    { fontSize:36, fontWeight:800, color:'#FFD700', marginBottom:4 },
  sub:     { color:'#555', fontSize:14, marginBottom:40 },
  form:    { display:'flex', flexDirection:'column', gap:12, textAlign:'left' },
  label:   { color:'#888', fontSize:12, fontWeight:500 },
  phoneRow:{ display:'flex', alignItems:'center', gap:8 },
  flag:    { background:'#1a1a1a', border:'1px solid #333', borderRadius:10, padding:'12px 14px', color:'#ccc', fontSize:14, whiteSpace:'nowrap' },
  input:   { flex:1, background:'#1a1a1a', border:'1px solid #333', borderRadius:10, padding:'12px 16px', color:'#fff', fontSize:15, outline:'none', width:'100%', boxSizing:'border-box' },
  error:   { color:'#ef4444', fontSize:13 },
  btn:     { background:'linear-gradient(135deg,#FFD700,#FFA500)', color:'#000', border:'none', borderRadius:50, padding:'14px', fontSize:16, fontWeight:700, cursor:'pointer', marginTop:8 },
  note:    { color:'#444', fontSize:12, marginTop:20, lineHeight:1.6 },
};