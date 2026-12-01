import React, { useEffect } from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── SPLASH SCREEN ────────────────────────────────────────────
export default function SplashScreen({ navigation }) {
  useEffect(() => {
    setTimeout(async () => {
      const token = await AsyncStorage.getItem('vegam_token') || await AsyncStorage.getItem('vegam_captain_token');
      navigation.replace(token ? 'Main' : 'Login');
    }, 2000);
  }, []);

  return (
    <View style={S.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d0d0d" />
      <Text style={S.logo}>Vegam</Text>
      <Text style={S.telugu}>వేగం</Text>
      <Text style={S.tagline}>Move the world</Text>
    </View>
  );
}

const S = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d0d0d', alignItems: 'center', justifyContent: 'center' },
  logo:      { fontSize: 56, fontWeight: '900', color: '#FFD700', letterSpacing: -2 },
  telugu:    { fontSize: 22, color: '#888', fontStyle: 'italic', marginTop: 4 },
  tagline:   { fontSize: 16, color: '#444', marginTop: 16 },
});
