import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar, Image } from 'react-native';
import { getServices, getProfile } from '../../utils/api';

const SERVICE_ICONS = { bike: '🏍️', auto: '🛺', erickshaw: '⚡', cycle: '🚲', sedan: '🚗', suv: '🚙', mini_truck: '🚛', tempo: '🚚', truck: '🚛', labour: '👷' };

export default function HomeScreen({ navigation }) {
  const [services, setServices] = useState([]);
  const [user, setUser]         = useState(null);

  useEffect(() => {
    getServices().then(r => setServices(r.data.data || [])).catch(() => {});
    getProfile().then(r => setUser(r.data.data)).catch(() => {});
  }, []);

  return (
    <View style={S.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d0d0d" />

      {/* Header */}
      <View style={S.header}>
        <View>
          <Text style={S.greeting}>Hello, {user?.name?.split(' ')[0] || 'there'} 👋</Text>
          <Text style={S.sub}>Where are you going today?</Text>
        </View>
        <TouchableOpacity style={S.notifBtn} onPress={() => navigation.navigate('Profile')}>
          <Text style={S.notifIcon}>👤</Text>
        </TouchableOpacity>
      </View>

      {/* Quick book bar */}
      <TouchableOpacity style={S.bookBar} onPress={() => navigation.navigate('Booking')}>
        <Text style={S.bookBarText}>📍  Enter pickup location...</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Services grid */}
        <Text style={S.sectionTitle}>Our Services</Text>
        <View style={S.grid}>
          {services.map(svc => (
            <TouchableOpacity key={svc._id} style={S.serviceCard} onPress={() => navigation.navigate('Booking', { serviceId: svc._id })}>
              <Text style={S.serviceIcon}>{SERVICE_ICONS[svc.vehicleType] || '🚗'}</Text>
              <Text style={S.serviceName}>{svc.name}</Text>
              <Text style={S.servicePrice}>From ₹{svc.pricing?.minimumFare}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Promo banner */}
        <View style={S.promoBanner}>
          <Text style={S.promoTitle}>🎉 First ride free!</Text>
          <Text style={S.promoSub}>Use code VEGAM1 on your first booking</Text>
        </View>

        {/* Quick links */}
        <Text style={S.sectionTitle}>Quick Access</Text>
        <View style={S.quickRow}>
          {[
            { icon: '📦', label: 'Send Parcel',   screen: 'Booking' },
            { icon: '🏠', label: 'Home Shifting',  screen: 'Booking' },
            { icon: '👷', label: 'Labour Help',    screen: 'Booking' },
            { icon: '✈️', label: 'Airport Ride',   screen: 'Booking' },
          ].map(q => (
            <TouchableOpacity key={q.label} style={S.quickCard} onPress={() => navigation.navigate(q.screen)}>
              <Text style={S.quickIcon}>{q.icon}</Text>
              <Text style={S.quickLabel}>{q.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Support */}
        <TouchableOpacity style={S.supportCard} onPress={() => navigation.navigate('Support')}>
          <Text style={S.supportText}>💬 Need help? Chat with us</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const S = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#0d0d0d' },
  header:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 50 },
  greeting:     { fontSize: 22, fontWeight: '800', color: '#fff' },
  sub:          { fontSize: 14, color: '#888', marginTop: 2 },
  notifBtn:     { width: 44, height: 44, borderRadius: 22, backgroundColor: '#111', alignItems: 'center', justifyContent: 'center' },
  notifIcon:    { fontSize: 20 },
  bookBar:      { margin: 16, backgroundColor: '#111', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#2a2a2a' },
  bookBarText:  { color: '#555', fontSize: 15 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#fff', marginHorizontal: 16, marginTop: 24, marginBottom: 12 },
  grid:         { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12 },
  serviceCard:  { width: '48%', backgroundColor: '#111', borderRadius: 16, padding: 16, margin: '1%', borderWidth: 1, borderColor: '#1a1a1a' },
  serviceIcon:  { fontSize: 32, marginBottom: 8 },
  serviceName:  { color: '#fff', fontWeight: '600', fontSize: 14, marginBottom: 4 },
  servicePrice: { color: '#FFD700', fontSize: 12 },
  promoBanner:  { margin: 16, backgroundColor: '#1a1200', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#FFD70033' },
  promoTitle:   { color: '#FFD700', fontWeight: '700', fontSize: 16, marginBottom: 4 },
  promoSub:     { color: '#aaa', fontSize: 13 },
  quickRow:     { flexDirection: 'row', paddingHorizontal: 12, gap: 8 },
  quickCard:    { flex: 1, backgroundColor: '#111', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#1a1a1a' },
  quickIcon:    { fontSize: 24, marginBottom: 6 },
  quickLabel:   { color: '#ccc', fontSize: 11, textAlign: 'center' },
  supportCard:  { margin: 16, backgroundColor: '#111', borderRadius: 14, padding: 18, borderWidth: 1, borderColor: '#333' },
  supportText:  { color: '#FFD700', fontWeight: '600', textAlign: 'center' },
});
