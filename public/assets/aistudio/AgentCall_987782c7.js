import { useState, useRef, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL  = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';
const ICE_SERVERS = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] };

export default function AgentCall({ callerId, callerName, callerType = 'agent', receiverId, receiverName, callType = 'voice', onClose, existingCallId, incoming = false }) {
  const [status, setStatus]     = useState(incoming ? 'active' : 'connecting');
  const [duration, setDuration] = useState(0);
  const [muted, setMuted]       = useState(false);
  const [videoOff, setVideoOff] = useState(false);

  const socketRef  = useRef(null);
  const pcRef      = useRef(null);
  const localRef   = useRef(null);
  const remoteRef  = useRef(null);
  const localStream = useRef(null);
  const timerRef   = useRef(null);
  const callId     = useRef(existingCallId || `call_${Date.now()}`);

  const cleanup = useCallback(() => {
    clearInterval(timerRef.current);
    localStream.current?.getTracks().forEach(t => t.stop());
    pcRef.current?.close();
    socketRef.current?.disconnect();
  }, []);

  useEffect(() => {
    (async () => {
      socketRef.current = io(SOCKET_URL);
      socketRef.current.emit('register_socket', { userId: callerId });

      pcRef.current = new RTCPeerConnection(ICE_SERVERS);
      pcRef.current.onicecandidate = ({ candidate }) => {
        if (candidate) socketRef.current.emit('webrtc:ice_candidate', { callId: callId.current, targetId: receiverId, candidate });
      };
      pcRef.current.ontrack = (e) => { if (remoteRef.current) remoteRef.current.srcObject = e.streams[0]; };

      const constraints = callType === 'video' ? { audio: true, video: true } : { audio: true, video: false };
      localStream.current = await navigator.mediaDevices.getUserMedia(constraints);
      if (localRef.current) localRef.current.srcObject = localStream.current;
      localStream.current.getTracks().forEach(t => pcRef.current.addTrack(t, localStream.current));

      if (!incoming) {
        socketRef.current.emit('webrtc:call_request', { callId: callId.current, callerId, callerName, callerType, receiverId, receiverType: 'customer', callType });
        setStatus('ringing');
        socketRef.current.on('webrtc:call_accepted', async () => {
          setStatus('active');
          timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
          const offer = await pcRef.current.createOffer();
          await pcRef.current.setLocalDescription(offer);
          socketRef.current.emit('webrtc:offer', { callId: callId.current, targetId: receiverId, sdp: offer });
        });
      } else {
        setStatus('active');
        timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
      }

      socketRef.current.on('webrtc:offer', async ({ sdp }) => {
        await pcRef.current.setRemoteDescription(new RTCSessionDescription(sdp));
        const answer = await pcRef.current.createAnswer();
        await pcRef.current.setLocalDescription(answer);
        socketRef.current.emit('webrtc:answer', { callId: callId.current, targetId: receiverId, sdp: answer });
      });
      socketRef.current.on('webrtc:answer', async ({ sdp }) => { await pcRef.current.setRemoteDescription(new RTCSessionDescription(sdp)); });
      socketRef.current.on('webrtc:ice_candidate', async ({ candidate }) => { if (candidate) await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate)); });
      socketRef.current.on('webrtc:call_ended', () => { setStatus('ended'); cleanup(); setTimeout(() => onClose?.(), 1000); });
    })();
    return cleanup;
  }, []);

  const endCall = () => {
    socketRef.current?.emit('webrtc:end_call', { callId: callId.current, targetId: receiverId, endedBy: callerId });
    setStatus('ended');
    cleanup();
    setTimeout(() => onClose?.(), 800);
  };

  const toggleMute  = () => { const t = localStream.current?.getAudioTracks()[0]; if (t) { t.enabled = !t.enabled; setMuted(!muted); } };
  const toggleVideo = () => { const t = localStream.current?.getVideoTracks()[0]; if (t) { t.enabled = !t.enabled; setVideoOff(!videoOff); } };
  const fmt = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  return (
    <div style={S.overlay}>
      <div style={S.window}>
        {callType === 'video' && <div style={S.videos}><video ref={remoteRef} autoPlay playsInline style={S.remote} /><video ref={localRef} autoPlay playsInline muted style={S.local} /></div>}
        <div style={S.info}>
          <div style={S.av}>{receiverName?.[0] || 'C'}</div>
          <div style={S.name}>{receiverName || 'Customer'}</div>
          <div style={S.stat}>{status === 'ringing' ? '📞 Ringing...' : status === 'active' ? `🟢 ${fmt(duration)}` : '📵 Ended'}</div>
        </div>
        <div style={S.ctrls}>
          <button onClick={toggleMute}  style={{ ...S.btn, background: muted ? '#ef4444' : '#2a2a2a' }}>{muted ? '🔇' : '🎤'}</button>
          {callType === 'video' && <button onClick={toggleVideo} style={{ ...S.btn, background: videoOff ? '#ef4444' : '#2a2a2a' }}>{videoOff ? '📷' : '🎥'}</button>}
          <button onClick={endCall} style={{ ...S.btn, background: '#ef4444', width: 64, height: 64, fontSize: 24 }}>📵</button>
        </div>
      </div>
    </div>
  );
}

export function IncomingCallBanner({ callerName, callType, onAccept, onReject }) {
  return (
    <div style={{ position: 'fixed', top: 20, right: 20, background: '#111', border: '1px solid #FFD700', borderRadius: 16, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14, zIndex: 10000, boxShadow: '0 8px 32px rgba(0,0,0,0.6)', minWidth: 300 }}>
      <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18, color: '#000' }}>{callerName?.[0] || 'C'}</div>
      <div style={{ flex: 1 }}>
        <div style={{ color: '#fff', fontWeight: 600 }}>{callerName}</div>
        <div style={{ color: '#aaa', fontSize: 13 }}>Incoming {callType === 'video' ? 'Video' : 'Voice'} Call</div>
      </div>
      <button onClick={onReject} style={{ background: '#ef4444', border: 'none', borderRadius: '50%', width: 44, height: 44, fontSize: 20, cursor: 'pointer' }}>📵</button>
      <button onClick={onAccept} style={{ background: '#22c55e', border: 'none', borderRadius: '50%', width: 44, height: 44, fontSize: 20, cursor: 'pointer' }}>📞</button>
    </div>
  );
}

const S = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  window:  { background: '#0d0d0d', borderRadius: 24, overflow: 'hidden', width: 380, maxWidth: '95vw', border: '1px solid #2a2a2a' },
  videos:  { position: 'relative', background: '#000', height: 260 },
  remote:  { width: '100%', height: '100%', objectFit: 'cover' },
  local:   { position: 'absolute', bottom: 12, right: 12, width: 90, height: 120, borderRadius: 10, objectFit: 'cover', border: '2px solid #FFD700' },
  info:    { padding: '32px 24px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, background: 'linear-gradient(180deg,#1a1200,#0d0d0d)' },
  av:      { width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#FFD700,#FFA500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, color: '#000' },
  name:    { color: '#fff', fontWeight: 700, fontSize: 20 },
  stat:    { color: '#aaa', fontSize: 14 },
  ctrls:   { display: 'flex', justifyContent: 'center', gap: 16, padding: '20px', borderTop: '1px solid #1a1a1a' },
  btn:     { width: 52, height: 52, borderRadius: '50%', border: 'none', fontSize: 20, cursor: 'pointer' },
};
