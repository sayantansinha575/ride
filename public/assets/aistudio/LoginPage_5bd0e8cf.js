import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminLogin } from '../utils/api';
import { useAdminAuth } from '../App';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAdminAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await adminLogin(form);
      login(res.data.token, res.data.admin);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>Vegam</div>
        <div style={styles.sub}>Admin Panel</div>
        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="email" placeholder="Admin email"
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
            required style={styles.input}
          />
          <input
            type="password" placeholder="Password"
            value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
            required style={styles.input}
          />
          <button type="submit" disabled={loading} style={styles.btn}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page:  { minHeight: '100vh', background: '#0d0d0d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, sans-serif' },
  card:  { background: '#111', border: '1px solid #222', borderRadius: 20, padding: '48px 40px', width: 380, textAlign: 'center' },
  logo:  { fontSize: 36, fontWeight: 800, color: '#FFD700', marginBottom: 4 },
  sub:   { color: '#555', fontSize: 14, marginBottom: 40, textTransform: 'uppercase', letterSpacing: '0.1em' },
  form:  { display: 'flex', flexDirection: 'column', gap: 14 },
  input: { background: '#1a1a1a', border: '1px solid #333', borderRadius: 10, padding: '13px 16px', color: '#fff', fontSize: 15, outline: 'none' },
  btn:   { background: 'linear-gradient(135deg, #FFD700, #FFA500)', color: '#000', border: 'none', borderRadius: 50, padding: '14px', fontSize: 16, fontWeight: 700, cursor: 'pointer', marginTop: 8 },
};
