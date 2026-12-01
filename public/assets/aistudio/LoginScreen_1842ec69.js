import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, StatusBar, KeyboardAvoidingView, Platform } from 'react-native';
import auth from '@react-native-firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { verifyOtp } from '../../utils/api';

export default function LoginScreen({ navigation }) {
  const [phone, setPhone]       = useState('');
  const [otp, setOtp]           = useState('');
  const [confirm, setConfirm]   = useState(null);
  const [step, setStep]         = useState('phone'); // phone | otp
  const [loading, setLoading]   = useState(false);
  const [name, setName]         = useState('');

  const handleSendOtp = async () => {
    if (phone.length < 10) { Alert.alert('Enter valid phone number'); return; }
    setLoading(true);
    try {
      const confirmation = await auth().signInWithPhoneNumber(`+91${phone}`);
      setConfirm(confirmation);
      setStep('otp');
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) { Alert.alert('Enter 6-digit OTP'); return; }
    setLoading(true);
    try {
      const result    = await confirm.confirm(otp);
      const idToken   = await result.user.getIdToken();
      const res       = await verifyOtp({ idToken, name });
      await AsyncStorage.setItem('vegam_token', res.data.token);
      navigation.replace('Main');
    } catch (e) {
      Alert.alert('Invalid OTP', 'Please check the OTP and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={S.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d0d0d" />

      <Text style={S.logo}>Vegam</Text>
      <Text style={S.tagline}>Sign in to continue</Text>

      {step === 'phone' ? (
        <View style={S.form}>
          <View style={S.phoneRow}>
            <View style={S.countryCode}><Text style={S.ccText}>🇮🇳 +91</Text></View>
            <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10}
              placeholder="Phone number" placeholderTextColor="#555" style={S.phoneInput} />
          </View>
          <TextInput value={name} onChangeText={setName} placeholder="Your name (new users)"
            placeholderTextColor="#555" style={S.input} />
          <TouchableOpacity style={[S.btn, loading && S.btnDisabled]} onPress={handleSendOtp} disabled={loading}>
            <Text style={S.btnText}>{loading ? 'Sending OTP...' : 'Send OTP →'}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={S.form}>
          <Text style={S.otpLabel}>Enter OTP sent to +91 {phone}</Text>
          <TextInput value={otp} onChangeText={setOtp} keyboardType="numeric" maxLength={6}
            placeholder="6-digit OTP" placeholderTextColor="#555" style={[S.input, S.otpInput]} />
          <TouchableOpacity style={[S.btn, loading && S.btnDisabled]} onPress={handleVerifyOtp} disabled={loading}>
            <Text style={S.btnText}>{loading ? 'Verifying...' : 'Verify & Login →'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setStep('phone')} style={S.backBtn}>
            <Text style={S.backText}>← Change number</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={S.terms}>By continuing, you agree to our Terms of Service and Privacy Policy.</Text>
    </KeyboardAvoidingView>
  );
}

const S = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#0d0d0d', padding: 28, justifyContent: 'center' },
  logo:       { fontSize: 44, fontWeight: '900', color: '#FFD700', textAlign: 'center', marginBottom: 4 },
  tagline:    { color: '#666', textAlign: 'center', fontSize: 15, marginBottom: 48 },
  form:       { gap: 16 },
  phoneRow:   { flexDirection: 'row', gap: 10 },
  countryCode:{ backgroundColor: '#111', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#2a2a2a', justifyContent: 'center' },
  ccText:     { color: '#ccc', fontSize: 14, fontWeight: '600' },
  phoneInput: { flex: 1, backgroundColor: '#111', borderRadius: 12, padding: 16, color: '#fff', fontSize: 16, borderWidth: 1, borderColor: '#2a2a2a' },
  input:      { backgroundColor: '#111', borderRadius: 12, padding: 16, color: '#fff', fontSize: 16, borderWidth: 1, borderColor: '#2a2a2a' },
  otpInput:   { fontSize: 24, fontWeight: '700', textAlign: 'center', letterSpacing: 12 },
  otpLabel:   { color: '#888', textAlign: 'center', fontSize: 14 },
  btn:        { backgroundColor: '#FFD700', borderRadius: 14, padding: 18, alignItems: 'center', marginTop: 8 },
  btnDisabled:{ opacity: 0.6 },
  btnText:    { color: '#000', fontWeight: '800', fontSize: 16 },
  backBtn:    { alignItems: 'center', padding: 8 },
  backText:   { color: '#888', fontSize: 14 },
  terms:      { color: '#444', textAlign: 'center', fontSize: 12, marginTop: 40, lineHeight: 18 },
});
