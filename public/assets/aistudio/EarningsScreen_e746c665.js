import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { getEarnings, getCapProfile } from '../../utils/api';

export default function EarningsScreen() {
  const [captain, setCaptain]   = useState(null);
  const [earnings, setEarnings] = useState([]);
  const [total, setTotal]       = useState(0);
  const [period, setPeriod]     = useState('week');

  const load = async () => {
    try {
      const cap = await getCapProfile();
      setCaptain(cap.data.data);
      const now   = new Date();
      const from  = new Date();
      if (period === 'today') from.setHours(0, 0, 0, 0);
      else if (period === 'week')  from.setDate(now.getDate() - 7);
      else if (period === 'month') from.setDate(1);

      const earn = await getEarnings({ from: from.toISOString(), to: now.toISOString() });
      setEarnings(earn.data.rides || []);
      setTotal(earn.data.total || 0);
    } catch {}
  };

  useEffect(() => { load(); }, [period]);

  const PERIODS = [{ key: 'today', label: 'Today' }, { key: 'week', label: 'This Week' }, { key: 'month', label: 'This Month' }];

  return (
    <View style={S.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d0d0d" />
      <Text style={S.pageTitle}>My Earnings</Text>

      {/* Wallet balance */}
      <View style={S.walletCard}>
        <Text style={S.walletLabel}>Wallet Balance</Text>
        <Text style={S.walletBal}>₹{captain?.walletBalance || 0}</Text>
        <TouchableOpacity style={S.withdrawBtn}>
          <Text style={S.withdrawText}>Request Payout →</Text>
        </TouchableOpacity>
      </View>

      {/* Period filter */}
      <View style={S.periodRow}>
        {PERIODS.map(p => (
          <TouchableOpacity key={p.key} onPress={() => setPeriod(p.key)} style={[S.periodBtn, period === p.key && S.periodActive]}>
            <Text style={[S.periodText, period === p.key && S.periodTextActive]}>{p.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Period total */}
      <View style={S.totalCard}>
        <Text style={S.totalLabel}>Earned this period</Text>
        <Text style={S.totalAmt}>₹{total}</Text>
        <Text style={S.rideCount}>{earnings.length} rides</Text>
      </View>

      {/* Rides list */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {earnings.map((r, i) => (
          <View key={i} style={S.rideRow}>
            <View style={S.rideIcon}><Text style={{ fontSize: 18 }}>🚗</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={S.rideId}>{r.bookingId}</Text>
              <Text style={S.rideDate}>{new Date(r.completedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
            </View>
            <Text style={S.rideEarn}>+₹{r.captainEarning || 0}</Text>
          </View>
        ))}
        {earnings.length === 0 && (
          <View style={S.empty}>
            <Text style={{ fontSize: 40, marginBottom: 8 }}>💰</Text>
            <Text style={{ color: '#555', fontSize: 14 }}>No rides in this period</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const S = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#0d0d0d', padding: 20, paddingTop: 50 },
  pageTitle:       { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 20 },
  walletCard:      { backgroundColor: '#1a1200', borderRadius: 20, padding: 24, marginBottom: 20, borderWidth: 1, borderColor: '#FFD70033', alignItems: 'center' },
  walletLabel:     { color: '#888', fontSize: 13, marginBottom: 4 },
  walletBal:       { color: '#FFD700', fontSize: 44, fontWeight: '900', marginBottom: 16 },
  withdrawBtn:     { backgroundColor: '#FFD700', borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  withdrawText:    { color: '#000', fontWeight: '700', fontSize: 14 },
  periodRow:       { flexDirection: 'row', gap: 8, marginBottom: 16 },
  periodBtn:       { flex: 1, backgroundColor: '#111', borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: '#2a2a2a' },
  periodActive:    { backgroundColor: '#1a1200', borderColor: '#FFD700' },
  periodText:      { color: '#666', fontSize: 13 },
  periodTextActive:{ color: '#FFD700', fontWeight: '700' },
  totalCard:       { backgroundColor: '#111', borderRadius: 16, padding: 20, marginBottom: 16, alignItems: 'center', borderWidth: 1, borderColor: '#1a1a1a' },
  totalLabel:      { color: '#666', fontSize: 13 },
  totalAmt:        { color: '#22c55e', fontSize: 36, fontWeight: '900', marginVertical: 4 },
  rideCount:       { color: '#555', fontSize: 12 },
  rideRow:         { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderColor: '#1a1a1a' },
  rideIcon:        { width: 40, height: 40, borderRadius: 20, backgroundColor: '#111', alignItems: 'center', justifyContent: 'center' },
  rideId:          { color: '#ccc', fontWeight: '600', fontSize: 14 },
  rideDate:        { color: '#666', fontSize: 12, marginTop: 2 },
  rideEarn:        { color: '#22c55e', fontWeight: '800', fontSize: 16 },
  empty:           { alignItems: 'center', paddingVertical: 60 },
});
