import React from 'react';
import { View, Text, StyleSheet, StatusBar, TouchableOpacity } from 'react-native';
export default function TrackingScreen({ navigation }) {
  return (
    <View style={S.c}>
      <StatusBar barStyle="light-content" backgroundColor="#0d0d0d" />
      <TouchableOpacity onPress={() => navigation.goBack()} style={S.back}><Text style={S.backTxt}>← Back</Text></TouchableOpacity>
      <Text style={S.title}>TrackingScreen</Text>
      <Text style={S.sub}>Screen content loads here</Text>
    </View>
  );
}
const S = StyleSheet.create({ c: { flex:1, backgroundColor:'#0d0d0d', padding:24, paddingTop:50 }, back: { marginBottom:24 }, backTxt: { color:'#FFD700', fontSize:15 }, title: { fontSize:28, fontWeight:'800', color:'#fff', marginBottom:8 }, sub: { color:'#555', fontSize:14 } });
