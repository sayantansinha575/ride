import { useState, useRef, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL  = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';
const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    // Add TURN server for production:
    // { urls: 'turn:your.turn.server', username: 'user', credential: 'pass' }
  ],
};

// callType: 'voice' | 'video'
// callerId, callerName, callerType: who is calling
// receiverId, receiverName: who to call
// onClose: callback when call ends

export default function WebRTCCall({ callerId, callerName, callerType = 'customer', receiverId, receiverName, callType = 'voice', onClose }) {
  const [status, setStatus]         = useState('connecting'); // connecting|ringing|active|ended
  const [duration, setDuration]     = useState(0);
  const [muted, setMuted]           = useState(false);
  const [videoOff, setVideoOff]     = useState(false);
  const [remoteActive, setRemote]   = useState(false);

  const socketRef = useRef(null);
  const pcRef     = useRef(null);
  const localRef  = useRef(null);  // local video element
  const remoteRef = useRef(null);  // remote video element
  const localStream  = useRef(null);
  const timerRef  = useRef(null);
  const callId    = useRef(`call_${Date.now()}_${callerId}`);

  const initSocket = useCallback(() => {
    socketRef.current = io(SOCKET_URL);
    socketRef.current.emit('register_socket', { userId: callerId });

    // Incoming signals
    socketRef.current.on('webrtc:call_accepted', async () => {
      setStatus('active');
      timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
      await createOffer();
    });

    socketRef.current.on('webrtc:call_rejected', () => {
      setStatus('ended');
      cleanup();
      onClose?.();
    });

    socketRef.current.on('webrtc:offer', async ({ sdp }) => {
      await pcRef.current.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await pcRef.current.createAnswer();
      await pcRef.current.setLocalDescription(answer);
      socketRef.current.emit('webrtc:answer', { callId: callId.current, targetId: receiverId, sdp: answer });
    });

    socketRef.current.on('webrtc:answer', async ({ sdp }) => {
      await pcRef.current.setRemoteDescription(new RTCSessionDescription(sdp));
    });

    socketRef.current.on('webrtc:ice_candidate', async ({ candidate }) => {
      if (candidate) await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
    });

    socketRef.current.on('webrtc:call_ended', () => {
      setStatus('ended');
      cleanup();
      setTimeout(() => onClose?.(), 1500);
    });
  }, [callerId, receiverId]);

  const initPeerConnection = useCallback(async () => {
    pcRef.current = new RTCPeerConnection(ICE_SERVERS);

    pcRef.current.onicecandidate = ({ candidate }) => {
      if (candidate) {
        socketRef.current.emit('webrtc:ice_candidate', { callId: callId.current, targetId: receiverId, candidate });
      }
    };

    pcRef.current.ontrack = (event) => {
      if (remoteRef.current) {
        remoteRef.current.srcObject = event.streams[0];
        setRemote(true);
      }
    };

    // Get local media
    const constraints = callType === 'video'
      ? { audio: true, video: { width: 1280, height: 720 } }
      : { audio: true, video: false };

    localStream.current = await navigator.mediaDevices.getUserMedia(constraints);
    if (localRef.current) localRef.current.srcObject = localStream.current;
    localStream.current.getTracks().forEach(track => pcRef.current.addTrack(track, localStream.current));
  }, [callType, receiverId]);

  const createOffer = async () => {
    const offer = await pcRef.current.createOffer();
    await pcRef.current.setLocalDescription(offer);
    socketRef.current.emit('webrtc:offer', { callId: callId.current, targetId: receiverId, sdp: offer });
  };

  useEffect(() => {
    (async () => {
      initSocket();
      await initPeerConnection();
      // Initiate call
      socketRef.current.emit('webrtc:call_request', {
        callId: callId.current,
        callerId, callerName, callerType,
        receiverId, receiverType: 'agent',
        callType,
      });
      setStatus('ringing');
    })();

    return () => cleanup();
  }, []);

  const cleanup = () => {
    clearInterval(timerRef.current);
    localStream.current?.getTracks().forEach(t => t.stop());
    pcRef.current?.close();
    socketRef.current?.disconnect();
  };

  const endCall = () => {
    socketRef.current?.emit('webrtc:end_call', { callId: callId.current, targetId: receiverId, endedBy: callerId });
    setStatus('ended');
    cleanup();
    setTimeout(() => onClose?.(), 1000);
  };

  const toggleMute = () => {
    const audio = localStream.current?.getAudioTracks()[0];
    if (audio) { audio.enabled = !audio.enabled; setMuted(!muted); }
  };

  const toggleVideo = () => {
    const video = localStream.current?.getVideoTracks()[0];
    if (video) { video.enabled = !video.enabled; setVideoOff(!videoOff); }
  };

  const fmt = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  return (
    <div style={styles.overlay}>
      <div style={styles.callWindow}>

        {/* Video streams */}
        {callType === 'video' && (
          <div style={styles.videoArea}>
            <video ref={remoteRef} autoPlay playsInline style={styles.remoteVideo} />
            <video ref={localRef}  autoPlay playsInline muted style={styles.localVideo} />
            {!remoteActive && status === 'active' && (
              <div style={styles.connecting}>Connecting video...</div>
            )}
          </div>
        )}

        {/* Call info */}
        <div style={callType === 'video' ? styles.infoOverlay : styles.infoStandalone}>
          <div style={styles.avatar}>{receiverName?.[0]?.toUpperCase() || 'S'}</div>
          <div style={styles.receiverName}>{receiverName || 'Support Agent'}</div>
          <div style={styles.callStatus}>
            {status === 'ringing' && '📞 Ringing...'}
            {status === 'active'  && `🟢 ${fmt(duration)}`}
            {status === 'ended'   && '📵 Call Ended'}
            {status === 'connecting' && '⏳ Connecting...'}
          </div>
          {callType === 'voice' && status === 'active' && (
            <div style={styles.waveform}>
              {Array(12).fill(0).map((_, i) => (
                <div key={i} style={{ ...styles.wave, animationDelay: `${i * 0.1}s`, height: `${20 + Math.random() * 30}px` }} />
              ))}
            </div>
          )}
        </div>

        {/* Controls */}
        <div style={styles.controls}>
          <button onClick={toggleMute}  style={{ ...styles.ctrl, background: muted    ? '#ef4444' : '#2a2a2a' }} title={muted ? 'Unmute' : 'Mute'}>
            {muted ? '🔇' : '🎤'}
          </button>
          {callType === 'video' && (
            <button onClick={toggleVideo} style={{ ...styles.ctrl, background: videoOff ? '#ef4444' : '#2a2a2a' }} title="Toggle camera">
              {videoOff ? '📷' : '🎥'}
            </button>
          )}
          <button onClick={endCall} style={{ ...styles.ctrl, background: '#ef4444', width: 64, height: 64, fontSize: 24 }} title="End call">
            📵
          </button>
        </div>

      </div>
      <style>{`@keyframes wave { 0%,100%{transform:scaleY(0.3)} 50%{transform:scaleY(1)} }`}</style>
    </div>
  );
}

// ─── INCOMING CALL BANNER ─────────────────────────────────────
export function IncomingCallBanner({ callerName, callType, onAccept, onReject }) {
  return (
    <div style={styles.incomingBanner}>
      <div style={styles.incomingAvatar}>{callerName?.[0]?.toUpperCase() || 'S'}</div>
      <div style={{ flex: 1 }}>
        <div style={{ color: '#fff', fontWeight: 600 }}>{callerName || 'Unknown'}</div>
        <div style={{ color: '#aaa', fontSize: 13 }}>Incoming {callType === 'video' ? 'Video' : 'Voice'} Call</div>
      </div>
      <button onClick={onReject} style={styles.rejectBtn}>📵</button>
      <button onClick={onAccept} style={styles.acceptBtn}>📞</button>
    </div>
  );
}

const styles = {
  overlay:          { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  callWindow:       { background: '#0d0d0d', borderRadius: 24, overflow: 'hidden', width: 400, maxWidth: '95vw', border: '1px solid #2a2a2a' },
  videoArea:        { position: 'relative', background: '#000', height: 280 },
  remoteVideo:      { width: '100%', height: '100%', objectFit: 'cover' },
  localVideo:       { position: 'absolute', bottom: 12, right: 12, width: 100, height: 130, borderRadius: 12, objectFit: 'cover', border: '2px solid #FFD700' },
  connecting:       { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontSize: 14 },
  infoStandalone:   { padding: '40px 24px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, background: 'linear-gradient(180deg,#1a1200,#0d0d0d)' },
  infoOverlay:      { padding: '16px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 },
  avatar:           { width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg,#FFD700,#FFA500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800, color: '#000' },
  receiverName:     { color: '#fff', fontWeight: 700, fontSize: 22 },
  callStatus:       { color: '#aaa', fontSize: 15 },
  waveform:         { display: 'flex', gap: 4, alignItems: 'center', marginTop: 8, height: 50 },
  wave:             { width: 4, background: '#FFD700', borderRadius: 4, animation: 'wave 1s ease-in-out infinite' },
  controls:         { display: 'flex', justifyContent: 'center', gap: 16, padding: '24px', borderTop: '1px solid #1a1a1a' },
  ctrl:             { width: 54, height: 54, borderRadius: '50%', border: 'none', fontSize: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  incomingBanner:   { position: 'fixed', top: 20, right: 20, background: '#111', border: '1px solid #333', borderRadius: 16, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14, zIndex: 10000, boxShadow: '0 8px 32px rgba(0,0,0,0.6)', minWidth: 300 },
  incomingAvatar:   { width: 44, height: 44, borderRadius: '50%', background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18, color: '#000' },
  acceptBtn:        { background: '#22c55e', border: 'none', borderRadius: '50%', width: 44, height: 44, fontSize: 20, cursor: 'pointer' },
  rejectBtn:        { background: '#ef4444', border: 'none', borderRadius: '50%', width: 44, height: 44, fontSize: 20, cursor: 'pointer' },
};
