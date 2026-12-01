import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = 'http://localhost:5000';

// Load Razorpay script dynamically
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

// ─── Main component ───────────────────────────────────────────────────────────
// Usage: <RazorpayCheckout rideId="..." fare={150} onSuccess={(payment) => {}} onClose={() => {}} />
export default function RazorpayCheckout({ rideId, fare, onSuccess, onClose }) {
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState('razorpay'); // razorpay | wallet
  const token = localStorage.getItem('vegam_token');
  const user = JSON.parse(localStorage.getItem('vegam_user') || '{}');

  const handleRazorpay = async () => {
    setLoading(true);
    try {
      // Load Razorpay SDK
      const loaded = await loadRazorpayScript();
      if (!loaded) { toast.error('Razorpay load failed. Internet check చెయ్యి.'); setLoading(false); return; }

      // Create order on backend
      const res = await axios.post(`${API}/api/payments/razorpay/create-order`,
        { rideId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const { orderId, amount, currency, paymentId } = res.data;

      // Open Razorpay checkout
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
        amount,
        currency,
        name: 'Vegam',
        description: 'Ride Payment',
        order_id: orderId,
        prefill: {
          name: user.name || '',
          contact: user.phone || '',
        },
        theme: { color: '#FFD700' },
        handler: async (response) => {
          // Verify payment on backend
          try {
            const verify = await axios.post(`${API}/api/payments/razorpay/verify`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              paymentId,
            }, { headers: { Authorization: `Bearer ${token}` } });

            if (verify.data.success) {
              toast.success('Payment successful! 🎉');
              onSuccess && onSuccess(verify.data.data);
            }
          } catch { toast.error('Payment verification failed'); }
        },
        modal: { ondismiss: () => { setLoading(false); onClose && onClose(); } },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  const handleWallet = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/api/payments/wallet/pay`,
        { rideId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        toast.success('Wallet payment successful! 🎉');
        onSuccess && onSuccess(res.data.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Wallet payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      background: '#111', border: '1px solid rgba(255,215,0,0.2)',
      borderRadius: 20, padding: 28, fontFamily: 'Inter, sans-serif',
    }}>
      <div style={{ fontWeight: 700, fontSize: 18, color: '#fff', marginBottom: 6 }}>Payment</div>
      <div style={{ color: '#555', fontSize: 14, marginBottom: 24 }}>Ride fare ₹{fare} pay చెయ్యి</div>

      {/* Method selector */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
        {[
          { id: 'razorpay', icon: '💳', label: 'UPI / Card / NetBanking' },
          { id: 'wallet',   icon: '👛', label: 'Vegam Wallet' },
        ].map(m => (
          <div key={m.id} onClick={() => setMethod(m.id)} style={{
            flex: 1, background: method === m.id ? 'rgba(255,215,0,0.08)' : 'rgba(255,255,255,0.03)',
            border: `1px solid ${method === m.id ? '#FFD700' : 'rgba(255,255,255,0.08)'}`,
            borderRadius: 12, padding: '14px 16px', cursor: 'pointer', textAlign: 'center',
          }}>
            <div style={{ fontSize: 24, marginBottom: 6 }}>{m.icon}</div>
            <div style={{ color: method === m.id ? '#FFD700' : '#888', fontSize: 12, fontWeight: method === m.id ? 700 : 400 }}>{m.label}</div>
          </div>
        ))}
      </div>

      {/* Fare summary */}
      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: '14px 16px', marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ color: '#666', fontSize: 14 }}>Ride Fare</span>
          <span style={{ color: '#ccc', fontSize: 14 }}>₹{fare}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <span style={{ color: '#fff', fontWeight: 700 }}>Total</span>
          <span style={{ color: '#FFD700', fontWeight: 800, fontSize: 18 }}>₹{fare}</span>
        </div>
      </div>

      {/* Pay button */}
      <button
        onClick={method === 'razorpay' ? handleRazorpay : handleWallet}
        disabled={loading}
        style={{
          width: '100%',
          background: loading ? '#333' : 'linear-gradient(135deg, #FFD700, #FFA500)',
          border: 'none', borderRadius: 50, padding: '15px',
          color: '#000', fontWeight: 800, fontSize: 16,
          cursor: loading ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s',
        }}>
        {loading ? '⏳ Processing...' : method === 'razorpay' ? `💳 Pay ₹${fare}` : `👛 Pay from Wallet`}
      </button>

      <p style={{ color: '#444', fontSize: 11, textAlign: 'center', marginTop: 10 }}>
        🔒 Secured by Razorpay • 100% Safe
      </p>
    </div>
  );
}