import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import WalletAddMoney from '../../components/shared/WalletAddMoney';

const API = 'http://localhost:5000';

export default function WalletPage() {
  const { user, loginUser } = useAuth();
  const [balance, setBalance] = useState(user?.wallet || 0);
  const [transactions, setTransactions] = useState([]);
  const token = localStorage.getItem('vegam_token');

  useEffect(() => {
    axios.get(`${API}/api/user/wallet`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (r.data.success) { setBalance(r.data.balance); setTransactions(r.data.transactions || []); } })
      .catch(() => {});
  }, []);

  const handleAddSuccess = (newBalance) => {
    setBalance(newBalance);
    loginUser(token, { ...user, wallet: newBalance });
    // Refresh transactions
    axios.get(`${API}/api/user/wallet`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (r.data.success) setTransactions(r.data.transactions || []); })
      .catch(() => {});
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />
      <div style={{ maxWidth: 600, margin: '0 auto', padding: '32px 20px 60px' }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>My Wallet</h1>

        {/* Balance card */}
        <div style={{
          background: 'linear-gradient(135deg, #1a1200, #111)',
          border: '1px solid rgba(255,215,0,0.2)', borderRadius: 20,
          padding: '32px 28px', marginBottom: 24, textAlign: 'center',
        }}>
          <div style={{ color: '#888', fontSize: 13, marginBottom: 8 }}>Available Balance</div>
          <div style={{ color: '#FFD700', fontSize: 52, fontWeight: 900 }}>₹{balance}</div>
          <div style={{ color: '#555', fontSize: 12, marginTop: 8 }}>Vegam Wallet • Secure</div>
        </div>

        {/* Add money */}
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24, marginBottom: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Add Money</div>
          <WalletAddMoney onSuccess={handleAddSuccess} />
        </div>

        {/* Transactions */}
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', fontWeight: 700, fontSize: 15 }}>
            Transaction History
          </div>
          {transactions.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#444' }}>No transactions yet</div>
          ) : transactions.map((t, i) => (
            <div key={i} style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 14, color: '#ccc' }}>{t.description || t.type}</div>
                <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>{new Date(t.createdAt).toLocaleDateString()}</div>
              </div>
              <div style={{ color: t.type === 'credit' ? '#4ade80' : '#f87171', fontWeight: 700, fontSize: 15 }}>
                {t.type === 'credit' ? '+' : '-'}₹{t.amount}
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}