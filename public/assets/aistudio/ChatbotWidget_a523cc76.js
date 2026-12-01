import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000';

const QUICK_REPLIES = [
  'How to book a ride?',
  'Captain registration',
  'Fare estimate',
  'Cancel a booking',
  'Contact support',
];

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'నమస్కారం! 👋 Vegam AI Assistant ని. Bike taxi, Auto, Cab booking కి help చేస్తాను. ఏమి కావాలి?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) { setUnread(0); bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }
  }, [open, messages]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput('');
    const newMessages = [...messages, { role: 'user', text: msg }];
    setMessages(newMessages);
    setLoading(true);
    try {
      const token = localStorage.getItem('vegam_token');
      const res = await axios.post(`${API}/api/chatbot/message`,
        { message: msg },
        token ? { headers: { Authorization: `Bearer ${token}` } } : {}
      );
      const botMsg = res.data.reply || res.data.message || 'Sorry, response రాలేదు. Try again.';
      setMessages(m => [...m, { role: 'bot', text: botMsg }]);
      if (!open) setUnread(u => u + 1);
    } catch {
      setMessages(m => [...m, { role: 'bot', text: 'Sorry, అర్థం కాలేదు. Please try again లేదా support కి contact చెయ్యి.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, fontFamily: 'Inter, sans-serif' }}>

      {/* Chat window */}
      {open && (
        <div style={{
          width: 340, height: 480,
          background: '#111', border: '1px solid rgba(255,215,0,0.2)',
          borderRadius: 20, marginBottom: 12, overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
          animation: 'slideUp 0.2s ease',
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, #1a1500, #111)',
            borderBottom: '1px solid rgba(255,215,0,0.15)',
            padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #FFD700, #FFA500)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
            }}>🤖</div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>Vegam AI Assistant</div>
              <div style={{ color: '#4ade80', fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', display: 'inline-block' }} />
                Online
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={{
              marginLeft: 'auto', background: 'none', border: 'none',
              color: '#555', cursor: 'pointer', fontSize: 18, padding: 4,
            }}>✕</button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '80%', padding: '10px 14px', borderRadius: m.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  background: m.role === 'user' ? 'linear-gradient(135deg, #FFD700, #FFA500)' : 'rgba(255,255,255,0.06)',
                  color: m.role === 'user' ? '#000' : '#ddd',
                  fontSize: 13, lineHeight: 1.6,
                  border: m.role === 'bot' ? '1px solid rgba(255,255,255,0.06)' : 'none',
                }}>{m.text}</div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{
                  padding: '10px 16px', borderRadius: '16px 16px 16px 4px',
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.06)',
                }}>
                  <span style={{ color: '#FFD700' }}>● ● ●</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick replies */}
          {messages.length <= 2 && (
            <div style={{ padding: '0 14px 10px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {QUICK_REPLIES.map(q => (
                <button key={q} onClick={() => send(q)} style={{
                  background: 'rgba(255,215,0,0.08)', border: '1px solid rgba(255,215,0,0.2)',
                  borderRadius: 20, padding: '5px 12px', color: '#FFD700',
                  cursor: 'pointer', fontSize: 11, fontFamily: 'Inter, sans-serif',
                }}>{q}</button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{
            padding: '10px 14px', borderTop: '1px solid rgba(255,255,255,0.06)',
            display: 'flex', gap: 8,
          }}>
            <input
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Message type చెయ్యి..."
              style={{
                flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 12, padding: '10px 14px', color: '#fff', fontSize: 13, outline: 'none',
                fontFamily: 'Inter, sans-serif',
              }} />
            <button onClick={() => send()} disabled={loading || !input.trim()} style={{
              background: input.trim() ? 'linear-gradient(135deg, #FFD700, #FFA500)' : 'rgba(255,255,255,0.06)',
              border: 'none', borderRadius: 12, padding: '10px 14px',
              color: input.trim() ? '#000' : '#444', cursor: input.trim() ? 'pointer' : 'default',
              fontSize: 16, fontWeight: 700,
            }}>↑</button>
          </div>
        </div>
      )}

      {/* Toggle button */}
      <button onClick={() => setOpen(o => !o)} style={{
        width: 56, height: 56, borderRadius: '50%',
        background: open ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg, #FFD700, #FFA500)',
        border: open ? '1px solid rgba(255,255,255,0.15)' : 'none',
        cursor: 'pointer', fontSize: 24,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 4px 20px rgba(255,215,0,0.4)',
        transition: 'all 0.3s',
        position: 'relative',
      }}>
        {open ? '✕' : '🤖'}
        {!open && unread > 0 && (
          <div style={{
            position: 'absolute', top: -4, right: -4,
            width: 20, height: 20, borderRadius: '50%',
            background: '#ff4444', color: '#fff', fontSize: 11, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>{unread}</div>
        )}
      </button>

      <style>{`
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}