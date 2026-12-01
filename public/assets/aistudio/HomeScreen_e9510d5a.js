import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, Switch, Alert, Vibration } from 'react-native';
import { io } from 'socket.io-client';
import { toggleOnline, getCapProfile, acceptRide, cancelRide } from '../../utils/api';

const SOCKET_URL = 'https://api.vegam.app'; // Your backend URL

export default function CaptainHomeScreen({ navigation }) {
  const [captain, setCaptain]       = useState(null);
  const [isOnline, setIsOnline]     = useState(false);
  const [rideRequest, setRideRequest] = useState(null);
  const [countdown, setCountdown]   = useState(30);
  const socketRef = useRef(null);
  const timerRef  = useRef(null);
  const cdRef     = useRef(null);

  useEffect(() => {
    getCapProfile().then(r => {
      setCaptain(r.data.data);
      setIsOnline(r.data.data.isOnline);
    }).catch(() => {});

    socketRef.current = io(SOCKET_URL);
    const captainId = 'CAPTAIN_ID'; // Replace with AsyncStorage token decode

    socketRef.current.emit('join_captain', captainId);

    // Incoming ride request
    socketRef.current.on('new_ride_request', (data) => {
      if (isOnline) {
        Vibration.vibrate([500, 500, 500]);
        setRideRequest(data);
        setCountdown(30);
        // Auto-decline after 30 seconds
        cdRef.current = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) {
              clearInterval(cdRef.current);
              setRideRequest(null);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    });

    return () => {
      socketRef.current?.disconnect();
      clearInterval(timerRef.current);
      clearInterval(cdRef.current);
    };
  }, []);

  const handleToggleOnline = async () => {
    try {
      const res = await toggleOnline();
      setIsOnline(res.data.isOnline);
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Could not toggle status');
    }
  };

  const handleAcceptRide = async () => {
    clearInterval(cdRef.current);
    try {
      await acceptRide(rideRequest.rideId);
      navigation.navigate('ActiveRide', { rideId: rideRequest.rideId });
      setRideRequest(null);
    } catch {
      Alert.alert('Error', 'Could not accept ride');
    }
  };

  const handleDeclineRide = () => {
    clearInterval(cdRef.current);
    setRideRequest(null);
  };

  return (
    <View style={S.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d0d0d" />

      {/* Header */}
      <View style={S.header}>
        <View>
          <Text style={S.name}>Hi, {captain?.name?.split(' ')[0] || 'Captain'} 👋</Text>
          <Text style={S.status}>{isOnline ? '🟢 You are online' : '🔴 You are offline'}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <Text style={{ fontSize: 28 }}>👤</Text>
        </TouchableOpacity>
      </View>

      {/* Online toggle */}
      <View style={S.toggleCard}>
        <View>
          <Text style={S.toggleTitle}>{isOnline ? 'Go Offline' : 'Go Online'}</Text>
          <Text style={S.toggleSub}>{isOnline ? 'Stop receiving ride requests' : 'Start receiving ride requests'}</Text>
        </View>
        <Switch
          value={isOnline}
          onValueChange={handleToggleOnline}
          trackColor={{ false: '#333', true: '#FFD700' }}
          thumbColor={isOnline ? '#000' : '#888'}
          style={{ transform: [{ scaleX: 1.3 }, { scaleY: 1.3 }] }}
        />
      </View>

      {/* Stats today */}
      <View style={S.statsRow}>
        <View style={S.statCard}>
          <Text style={S.statNum}>{captain?.totalRides || 0}</Text>
          <Text style={S.statLabel}>Total Rides</Text>
        </View>
        <View style={S.statCard}>
          <Text style={S.statNum}>{captain?.averageRating ? `${captain.averageRating}★` : '—'}</Text>
          <Text style={S.statLabel}>Rating</Text>
        </View>
        <View style={S.statCard}>
          <Text style={[S.statNum, { color: '#22c55e' }]}>₹{captain?.walletBalance || 0}</Text>
          <Text style={S.statLabel}>Wallet</Text>
        </View>
      </View>

      {/* Quick nav */}
      <View style={S.navGrid}>
        {[
          { icon: '💰', label: 'Earnings',  screen: 'Earnings' },
          { icon: '🗺️', label: 'Ride History', screen: 'Rides' },
          { icon: '📄', label: 'Documents', screen: 'Documents' },
          { icon: '💬', label: 'Support',   screen: 'Support' },
        ].map(n => (
          <TouchableOpacity key={n.label} style={S.navCard} onPress={() => navigation.navigate(n.screen)}>
            <Text style={S.navIcon}>{n.icon}</Text>
            <Text style={S.navLabel}>{n.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {captain?.status !== 'approved' && (
        <View style={S.warningCard}>
          <Text style={S.warningText}>⏳ Your account is under review. You'll be notified once approved.</Text>
        </View>
      )}

      {/* Incoming ride request overlay */}
      {rideRequest && (
        <View style={S.rideOverlay}>
          <View style={S.rideCard}>
            <Text style={S.rideTitle}>🚨 New Ride Request!</Text>
            <Text style={S.rideTimer}>{countdown}s</Text>

            <View style={S.rideInfo}>
              <Text style={S.rideLabel}>Pickup</Text>
              <Text style={S.rideValue}>{rideRequest.pickup?.address}</Text>
            </View>
            <View style={S.rideInfo}>
              <Text style={S.rideLabel}>Estimated Fare</Text>
              <Text style={[S.rideValue, { color: '#FFD700', fontSize: 22, fontWeight: '800' }]}>₹{rideRequest.estimatedFare}</Text>
            </View>

            <View style={S.rideActions}>
              <TouchableOpacity style={S.declineBtn} onPress={handleDeclineRide}>
                <Text style={S.declineText}>✕ Decline</Text>
              </TouchableOpacity>
              <TouchableOpacity style={S.acceptBtn} onPress={handleAcceptRide}>
                <Text style={S.acceptText}>✓ Accept</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const S = StyleSheet.create({
  container:   { flex: 1, backgroundColor: '#0d0d0d' },
  header:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 50 },
  name:        { fontSize: 22, fontWeight: '800', color: '#fff' },
  status:      { fontSize: 13, color: '#888', marginTop: 2 },
  toggleCard:  { margin: 16, backgroundColor: '#111', borderRadius: 16, padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#2a2a2a' },
  toggleTitle: { color: '#fff', fontWeight: '700', fontSize: 16 },
  toggleSub:   { color: '#666', fontSize: 12, marginTop: 2 },
  statsRow:    { flexDirection: 'row', marginHorizontal: 16, gap: 10 },
  statCard:    { flex: 1, backgroundColor: '#111', borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#1a1a1a' },
  statNum:     { fontSize: 22, fontWeight: '800', color: '#FFD700' },
  statLabel:   { color: '#666', fontSize: 11, marginTop: 4 },
  navGrid:     { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, marginTop: 20 },
  navCard:     { width: '48%', backgroundColor: '#111', borderRadius: 14, padding: 20, margin: '1%', alignItems: 'center', borderWidth: 1, borderColor: '#1a1a1a' },
  navIcon:     { fontSize: 28, marginBottom: 8 },
  navLabel:    { color: '#ccc', fontSize: 13, fontWeight: '600' },
  warningCard: { margin: 16, backgroundColor: '#1a1200', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#FFD70033' },
  warningText: { color: '#aaa', fontSize: 13, lineHeight: 20 },
  rideOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', alignItems: 'center', justifyContent: 'center' },
  rideCard:    { backgroundColor: '#111', borderRadius: 24, padding: 28, width: '88%', borderWidth: 2, borderColor: '#FFD700' },
  rideTitle:   { color: '#FFD700', fontSize: 20, fontWeight: '800', textAlign: 'center', marginBottom: 4 },
  rideTimer:   { color: '#f97316', fontSize: 36, fontWeight: '900', textAlign: 'center', marginBottom: 20 },
  rideInfo:    { marginBottom: 12 },
  rideLabel:   { color: '#666', fontSize: 12, marginBottom: 4 },
  rideValue:   { color: '#ccc', fontSize: 15 },
  rideActions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  declineBtn:  { flex: 1, backgroundColor: '#1a0000', borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#ef4444' },
  declineText: { color: '#ef4444', fontWeight: '700', fontSize: 16 },
  acceptBtn:   { flex: 1, backgroundColor: '#FFD700', borderRadius: 14, padding: 16, alignItems: 'center' },
  acceptText:  { color: '#000', fontWeight: '800', fontSize: 16 },
});
