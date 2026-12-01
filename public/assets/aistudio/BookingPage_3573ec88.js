import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import RazorpayCheckout from '../../components/shared/RazorpayCheckout';

const API = 'http://localhost:5000';

const SERVICES = [
  { id: 'bike',     icon: '🏍️', name: 'Bike Taxi',      desc: 'Fast & affordable', base: 15, perKm: 8,  min: 25,  color: '#FFD700' },
  { id: 'auto',     icon: '🛺', name: 'Auto Rickshaw',   desc: 'Comfortable',       base: 20, perKm: 12, min: 30,  color: '#FF9500' },
  { id: 'cab',      icon: '🚗', name: 'Cab Economy',     desc: 'AC cab rides',      base: 40, perKm: 14, min: 60,  color: '#00C9A7' },
  { id: 'shifting', icon: '🚚', name: 'Home Shifting',   desc: 'Move with ease',    base: 800,perKm: 25, min: 1000,color: '#845EF7' },
  { id: 'parcel',   icon: '📦', name: 'Parcel Delivery', desc: 'Send anything',     base: 30, perKm: 9,  min: 40,  color: '#FF6B6B' },
  { id: 'labour',   icon: '👷', name: 'Labour Help',     desc: 'Skilled workers',   base: 200,perKm: 0,  min: 200, color: '#4DABF7' },
];

export default function BookingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=service, 2=locations, 3=confirm, 4=payment
  const [selected, setSelected] = useState(null);
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [distance, setDistance] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookedRide, setBookedRide] = useState(null);

  const fare = selected ? Math.max(selected.min, selected.base + selected.perKm * distance) : 0;

  const handleBook = async () => {
    if (!pickup.trim() || !drop.trim()) { setError('Pickup & drop locations enter చెయ్యి'); return; }
    setLoading(true); setError('');
    try {
      const token = localStorage.getItem('vegam_token');
      const res = await axios.post(`${API}/api/rides/book`, {
        serviceType: selected.id,
        pickup: { address: pickup },
        drop: { address: drop },
        estimatedDistance: distance,
        estimatedFare: fare,
      }, { headers: { Authorization: `Bearer ${token}` } });
      setBookedRide(res.data.ride);
      setStep(4); // Go to payment step
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = (payment) => {
    navigate(`/track/${bookedRide._id}`);
  };

  const handlePayLater = () => {
    navigate(`/track/${bookedRide._id}`);
  };

  const STEPS = ['Select Service', 'Locations', 'Confirm', 'Payment'];

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Header />
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '32px 20px 60px' }}>

        {/* Progress */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 36 }}>
          {STEPS.map((s, i) => (
            <React.Fragment key={i}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <div style={{
                  width: 30, height: 30, borderRadius: '50%',
                  background: step > i + 1 ? '#FFD700' : step === i + 1 ? 'linear-gradient(135deg,#FFD700,#FFA500)' : 'rgba(255,255,255,0.08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: step >= i + 1 ? '#000' : '#555', fontWeight: 700, fontSize: 12,
                }}>{step > i + 1 ? '✓' : i + 1}</div>
                <div style={{ fontSize: 10, color: step === i + 1 ? '#FFD700' : '#555', marginTop: 5, textAlign: 'center' }}>{s}</div>
              </div>
              {i < 3 && <div style={{ flex: 2, height: 1, background: step > i + 1 ? '#FFD700' : 'rgba(255,255,255,0.08)', marginBottom: 20 }} />}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1 — Service */}
        {step === 1 && (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>Which service do you need?</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 14 }}>
              {SERVICES.map(svc => (
                <div key={svc.id} onClick={() => { setSelected(svc); setStep(2); }} style={{
                  background: '#111', border: `1px solid rgba(255,255,255,0.06)`,
                  borderRadius: 16, padding: '20px 18px', cursor: 'pointer', transition: 'all 0.2s',
                }}>
                  <div style={{ fontSize: 32, marginBottom: 10 }}>{svc.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{svc.name}</div>
                  <div style={{ color: '#666', fontSize: 12, marginBottom: 10 }}>{svc.desc}</div>
                  <div style={{ color: svc.color, fontWeight: 700, fontSize: 13 }}>₹{svc.min} min</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 2 — Locations */}
        {step === 2 && selected && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
              <div onClick={() => setStep(1)} style={{ cursor: 'pointer', color: '#FFD700', fontSize: 20 }}>←</div>
              <span style={{ fontSize: 22 }}>{selected.icon}</span>
              <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>{selected.name}</h2>
            </div>
            <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
              <div style={{ marginBottom: 20 }}>
                <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>📍 PICKUP</label>
                <input value={pickup} onChange={e => setPickup(e.target.value)} placeholder="Pickup address..."
                  style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '13px 16px', color: '#fff', fontSize: 15, outline: 'none', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 8 }}>🏁 DROP</label>
                <input value={drop} onChange={e => setDrop(e.target.value)} placeholder="Destination..."
                  style={{ width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '13px 16px', color: '#fff', fontSize: 15, outline: 'none', boxSizing: 'border-box' }} />
              </div>
            </div>
            <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
              <label style={{ color: '#888', fontSize: 12, display: 'block', marginBottom: 12 }}>📏 DISTANCE: {distance} km</label>
              <input type="range" min={1} max={50} value={distance} onChange={e => setDistance(Number(e.target.value))} style={{ width: '100%', accentColor: '#FFD700' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                {[1,5,10,20,30,50].map(d => (
                  <button key={d} onClick={() => setDistance(d)} style={{ background: distance===d?'rgba(255,215,0,0.15)':'rgba(255,255,255,0.04)', border:`1px solid ${distance===d?'#FFD700':'rgba(255,255,255,0.06)'}`, borderRadius:6, padding:'4px 10px', color:distance===d?'#FFD700':'#555', cursor:'pointer', fontSize:12 }}>{d}km</button>
                ))}
              </div>
            </div>
            {error && <div style={{ color:'#ff6b6b', fontSize:13, marginBottom:12 }}>⚠️ {error}</div>}
            <button onClick={() => { if(!pickup.trim()||!drop.trim()){setError('Locations enter చెయ్యి');return;} setError(''); setStep(3); }} style={{ width:'100%', background:'linear-gradient(135deg,#FFD700,#FFA500)', border:'none', borderRadius:50, padding:'16px', color:'#000', fontWeight:700, fontSize:16, cursor:'pointer' }}>Continue →</button>
          </div>
        )}

        {/* Step 3 — Confirm */}
        {step === 3 && selected && (
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:24 }}>
              <div onClick={() => setStep(2)} style={{ cursor:'pointer', color:'#FFD700', fontSize:20 }}>←</div>
              <h2 style={{ fontSize:20, fontWeight:700, margin:0 }}>Confirm Booking</h2>
            </div>
            <div style={{ background:'#111', border:'1px solid rgba(255,255,255,0.06)', borderRadius:16, padding:24, marginBottom:20 }}>
              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16, paddingBottom:16, borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ fontSize:36 }}>{selected.icon}</span>
                <div><div style={{ fontWeight:700, fontSize:18 }}>{selected.name}</div><div style={{ color:'#666', fontSize:13 }}>{selected.desc}</div></div>
              </div>
              {[['📍 Pickup', pickup],['🏁 Drop', drop],['📏 Distance', `${distance} km`]].map(([k,v]) => (
                <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ color:'#666', fontSize:14 }}>{k}</span>
                  <span style={{ color:'#ccc', fontSize:14, maxWidth:250, textAlign:'right' }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ background:'linear-gradient(135deg,rgba(255,215,0,0.1),rgba(255,165,0,0.05))', border:'1px solid rgba(255,215,0,0.25)', borderRadius:16, padding:24, marginBottom:20, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div>
                <div style={{ color:'#888', fontSize:13, marginBottom:4 }}>Estimated Fare</div>
                <div style={{ color:'#FFD700', fontSize:36, fontWeight:800 }}>₹{fare}</div>
              </div>
              <div style={{ textAlign:'right', color:'#555', fontSize:12, lineHeight:2 }}>
                <div>Base: ₹{selected.base}</div>
                {selected.perKm>0 && <div>₹{selected.perKm}/km × {distance}km</div>}
                <div>Min: ₹{selected.min}</div>
              </div>
            </div>
            {error && <div style={{ color:'#ff6b6b', fontSize:13, marginBottom:12 }}>⚠️ {error}</div>}
            <button onClick={handleBook} disabled={loading} style={{ width:'100%', background:loading?'#333':'linear-gradient(135deg,#FFD700,#FFA500)', border:'none', borderRadius:50, padding:'16px', color:'#000', fontWeight:700, fontSize:16, cursor:loading?'not-allowed':'pointer' }}>
              {loading ? '⏳ Booking...' : '✅ Confirm & Book'}
            </button>
          </div>
        )}

        {/* Step 4 — Payment */}
        {step === 4 && bookedRide && (
          <div>
            <h2 style={{ fontSize:20, fontWeight:700, marginBottom:24 }}>💳 Complete Payment</h2>
            <RazorpayCheckout
              rideId={bookedRide._id}
              fare={fare}
              onSuccess={handlePaymentSuccess}
              onClose={() => {}}
            />
            <button onClick={handlePayLater} style={{ width:'100%', marginTop:12, background:'transparent', border:'1px solid rgba(255,255,255,0.1)', borderRadius:50, padding:'14px', color:'#555', cursor:'pointer', fontSize:14 }}>
              Pay Later (Cash to Captain)
            </button>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}