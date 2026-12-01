import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = 'http://localhost:5000';

const loadRazorpayScript = () => new Promise((resolve) => {
  if (window.Razorpay) { resolve(true); return; }
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = () => resolve(true);
  s.onerror = () => resolve(false);
  document.body.appendChild(s);
});

export default function WalletAddMoney({ onSuccess }) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('vegam_token');
  const user = JSON.parse(localStorage.getItem('vegam_user') || '{}');

  const handleAdd = async () => {
    const amt = Number(amount);
    if (!amt || amt < 10) { toast.error('Minimum ₹10 enter చెయ్యి'); return; }
    setLoading(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) { toast.error('Razorpay load failed'); setLoading(false); return; }

      const res = await axios.post(`${API}/api/payments/wallet/add`,
        { amount: amt },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const { orderId, amount: orderAmount } = res.data;

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
        amount: orderAmount,
        currency: 'INR',
        name: 'Vegam Wallet',
        description: `Add ₹${amt} to Wallet`,
        order_id: orderId,
        prefill: { name: user.name || '', contact: user.phone || '' },
        theme: { color: '#FFD700' },
        handler: async (response) => {
          try {
            const verify = await axios.post(`${API}/api/payments/wallet/add/verify`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              amount: amt,
            }, { headers: { Authorization: `Bearer ${token}` } });

            if (verify.data.success) {
              toast.success(`₹${amt} wallet లో add అయింది! 🎉`);
              setAmount('');
              onSuccess && onSuccess(verify.data.walletBalance);
            }
          } catch { toast.error('Verification failed'); }
        },
        modal: { ondismiss: () => setLoading(false) },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: 'Inter, sans-serif' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        {[50, 100, 200, 500, 1000].map(a => (
          <button key={a} onClick={() => setAmount(String(a))} style={{
            background: amount === String(a) ? 'rgba(255,215,0,0.15)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${amount === String(a) ? '#FFD700' : 'rgba(255,255,255,0.08)'}`,
            borderRadius: 8, padding: '7px 14px',
            color: amount === String(a) ? '#FFD700' : '#888',
            cursor: 'pointer', fontSize: 13,
          }}>₹{a}</button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <input
          value={amount}
          onChange={e => setAmount(e.target.value.replace(/\D/g, ''))}
          placeholder="Enter amount"
          style={{
            flex: 1, background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 10, padding: '12px 16px', color: '#fff', fontSize: 15, outline: 'none',
          }} />
        <button onClick={handleAdd} disabled={loading || !amount} style={{
          background: 'linear-gradient(135deg,#FFD700,#FFA500)',
          border: 'none', borderRadius: 10, padding: '12px 20px',
          color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 14,
          opacity: !amount ? 0.5 : 1,
        }}>{loading ? '...' : 'Add Money'}</button>
      </div>
    </div>
  );
}