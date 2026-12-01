import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, TextInput, StatusBar } from 'react-native';
import { captainArrived, startRide, completeRide, cancelRide, updateLocation } from '../../utils/api';

export default function ActiveRideScreen({ route, navigation }) {
  const { rideId, rideData } = route.params || {};
  const [ride, setRide]     = useState(rideData || null);
  const [step, setStep]     = useState('accepted'); // accepted → arrived → otp → started → completed
  const [otp, setOtp]       = useState('');
  const [duration, setDuration] = useState(0);
  const timerRef = useRef(null);
  const locationRef = useRef(null);

  useEffect(() => {
    // Send location every 5 seconds during ride
    locationRef.current = setInterval(async () => {
      try {
        const Geolocation = require('react-native-geolocation-service').default;
        Geolocation.getCurrentPosition(pos => {
          updateLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        });
      } catch {}
    }, 5000);

    return () => {
      clearInterval(timerRef.current);
      clearInterval(locationRef.current);
    };
  }, []);

  const handleArrived = async () => {
    try {
      await captainArrived(rideId);
      setStep('arrived');
    } catch { Alert.alert('Error', 'Could not update status'); }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 4) { Alert.alert('Enter 4-digit OTP'); return; }
    try {
      await startRide(rideId, { otp });
      setStep('started');
      timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
    } catch { Alert.alert('Invalid OTP', 'Please ask customer for correct OTP'); }
  };

  const handleComplete = async () => {
    Alert.alert('Complete Ride?', 'Confirm ride completion', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Complete', onPress: async () => {
        clearInterval(timerRef.current);
        clearInterval(locationRef.current);
        try {
          await completeRide(rideId, { actualDuration: duration });
          navigation.navigate('Main');
          Alert.alert('Ride Completed! 🎉', 'Earnings added to your wallet.');
        } catch { Alert.alert('Error', 'Could not complete ride'); }
      }},
    ]);
  };

  const handleCancel = () => {
    Alert.alert('Cancel Ride?', 'Are you sure?', [
      { text: 'No', style: 'cancel' },
      { text: 'Yes, Cancel', style: 'destructive', onPress: async () => {
        await cancelRide(rideId, { cancelledBy: 'captain', reason: 'Captain cancelled' });
        clearInterval(locationRef.current);
        navigation.navigate('Main');
      }},
    ]);
  };

  const fmt = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  const STEPS = { accepted: 0, arrived: 1, otp: 2, started: 3 };

  return (
    <View style={S.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d0d0d" />

      {/* Progress bar */}
      <View style={S.progressBar}>
        {['Accepted','Arrived','OTP','Ride On'].map((label, i) => (
          <View key={label} style={S.progressStep}>
            <View style={[S.dot, STEPS[step] >= i && S.dotActive]} />
            <Text style={[S.dotLabel, STEPS[step] >= i && S.dotLabelActive]}>{label}</Text>
          </View>
        ))}
      </View>

      {/* Ride info */}
      <View style={S.rideCard}>
        <View style={S.locRow}>
          <Text style={S.locDot}>🟢</Text>
          <View style={{ flex: 1 }}>
            <Text style={S.locLabel}>Pickup</Text>
            <Text style={S.locAddr}>{ride?.pickup?.address || 'Loading...'}</Text>
          </View>
        </View>
        <View style={S.divider} />
        <View style={S.locRow}>
          <Text style={S.locDot}>🔴</Text>
          <View style={{ flex: 1 }}>
            <Text style={S.locLabel}>Drop</Text>
            <Text style={S.locAddr}>{ride?.dropoff?.address || 'Loading...'}</Text>
          </View>
        </View>
        <View style={S.fareRow}>
          <Text style={S.fareLabel}>Estimated Fare</Text>
          <Text style={S.fareVal}>₹{ride?.estimatedFare || '—'}</Text>
        </View>
      </View>

      {/* Timer when riding */}
      {step === 'started' && (
        <View style={S.timerCard}>
          <Text style={S.timerLabel}>Ride in progress</Text>
          <Text style={S.timer}>{fmt(duration)}</Text>
        </View>
      )}

      {/* OTP input */}
      {step === 'arrived' && (
        <View style={S.otpCard}>
          <Text style={S.otpTitle}>Ask customer for OTP to start ride</Text>
          <TextInput
            value={otp}
            onChangeText={setOtp}
            keyboardType="numeric"
            maxLength={4}
            placeholder="Enter 4-digit OTP"
            placeholderTextColor="#555"
            style={S.otpInput}
          />
          <TouchableOpacity style={S.otpBtn} onPress={handleVerifyOtp}>
            <Text style={S.otpBtnText}>Verify & Start Ride →</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Action buttons */}
      <View style={S.actions}>
        {step === 'accepted' && (
          <TouchableOpacity style={S.primaryBtn} onPress={handleArrived}>
            <Text style={S.primaryBtnText}>📍 I've Arrived at Pickup</Text>
          </TouchableOpacity>
        )}
        {step === 'started' && (
          <TouchableOpacity style={S.completeBtn} onPress={handleComplete}>
            <Text style={S.completeBtnText}>✅ Complete Ride</Text>
          </TouchableOpacity>
        )}
        {step !== 'started' && (
          <TouchableOpacity style={S.cancelBtn} onPress={handleCancel}>
            <Text style={S.cancelBtnText}>Cancel Ride</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const S = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#0d0d0d', padding: 20, paddingTop: 50 },
  progressBar:    { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 28 },
  progressStep:   { alignItems: 'center', flex: 1 },
  dot:            { width: 12, height: 12, borderRadius: 6, backgroundColor: '#333', marginBottom: 4 },
  dotActive:      { backgroundColor: '#FFD700' },
  dotLabel:       { color: '#555', fontSize: 10 },
  dotLabelActive: { color: '#FFD700' },
  rideCard:       { backgroundColor: '#111', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#1a1a1a', marginBottom: 16 },
  locRow:         { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 8 },
  locDot:         { fontSize: 16, marginTop: 2 },
  locLabel:       { color: '#666', fontSize: 11, marginBottom: 2 },
  locAddr:        { color: '#ccc', fontSize: 14, lineHeight: 20 },
  divider:        { height: 1, backgroundColor: '#1a1a1a', marginVertical: 4, marginLeft: 28 },
  fareRow:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderColor: '#1a1a1a' },
  fareLabel:      { color: '#666', fontSize: 13 },
  fareVal:        { color: '#FFD700', fontWeight: '800', fontSize: 22 },
  timerCard:      { backgroundColor: '#0f2a0f', borderRadius: 16, padding: 20, alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: '#22c55e33' },
  timerLabel:     { color: '#22c55e', fontSize: 13, marginBottom: 4 },
  timer:          { color: '#22c55e', fontSize: 40, fontWeight: '900', fontFamily: 'monospace' },
  otpCard:        { backgroundColor: '#111', borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#FFD70033' },
  otpTitle:       { color: '#ccc', fontSize: 14, textAlign: 'center', marginBottom: 16 },
  otpInput:       { backgroundColor: '#1a1a1a', borderRadius: 12, padding: 16, color: '#fff', fontSize: 28, fontWeight: '800', textAlign: 'center', letterSpacing: 12, marginBottom: 12, borderWidth: 1, borderColor: '#333' },
  otpBtn:         { backgroundColor: '#FFD700', borderRadius: 12, padding: 14, alignItems: 'center' },
  otpBtnText:     { color: '#000', fontWeight: '800', fontSize: 15 },
  actions:        { gap: 12, marginTop: 'auto' },
  primaryBtn:     { backgroundColor: '#FFD700', borderRadius: 16, padding: 18, alignItems: 'center' },
  primaryBtnText: { color: '#000', fontWeight: '800', fontSize: 16 },
  completeBtn:    { backgroundColor: '#14532d', borderRadius: 16, padding: 18, alignItems: 'center', borderWidth: 1, borderColor: '#22c55e' },
  completeBtnText:{ color: '#22c55e', fontWeight: '800', fontSize: 16 },
  cancelBtn:      { backgroundColor: 'transparent', borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  cancelBtnText:  { color: '#555', fontSize: 14 },
});
