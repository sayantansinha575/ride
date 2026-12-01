import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, StatusBar } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { uploadDocuments, getCapProfile } from '../../utils/api';

const DOCS = [
  { key: 'aadhaarFront',        label: 'Aadhaar Card (Front)',       required: true },
  { key: 'aadhaarBack',         label: 'Aadhaar Card (Back)',        required: true },
  { key: 'drivingLicenseFront', label: 'Driving License (Front)',    required: true },
  { key: 'drivingLicenseBack',  label: 'Driving License (Back)',     required: true },
  { key: 'panCard',             label: 'PAN Card',                   required: false },
  { key: 'bankPassbook',        label: 'Bank Passbook / Cheque',     required: true },
];

export default function DocumentsScreen() {
  const [files, setFiles]     = useState({});
  const [captain, setCaptain] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    getCapProfile().then(r => setCaptain(r.data.data)).catch(() => {});
  }, []);

  const pickFile = async (key) => {
    const result = await launchImageLibrary({ mediaType: 'mixed', quality: 0.8 });
    if (result.assets?.[0]) {
      setFiles(prev => ({ ...prev, [key]: result.assets[0] }));
    }
  };

  const handleUpload = async () => {
    const missing = DOCS.filter(d => d.required && !files[d.key] && !captain?.documents?.[d.key]);
    if (missing.length) {
      Alert.alert('Missing Documents', `Please upload: ${missing.map(d => d.label).join(', ')}`);
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      Object.entries(files).forEach(([key, file]) => {
        fd.append(key, { uri: file.uri, type: file.type, name: file.fileName || `${key}.jpg` });
      });
      await uploadDocuments(fd);
      Alert.alert('✅ Submitted!', 'Documents submitted for review. You will be notified within 2-3 business days.');
      setCaptain(prev => ({ ...prev, status: 'under_review' }));
    } catch {
      Alert.alert('Upload Failed', 'Please check your connection and try again.');
    } finally {
      setUploading(false);
    }
  };

  const STATUS_TEXT = { pending: '⏳ Not submitted', under_review: '🔵 Under Review', approved: '✅ Approved', rejected: '❌ Rejected', suspended: '⏸ Suspended' };
  const STATUS_COLOR = { pending: '#888', under_review: '#3b82f6', approved: '#22c55e', rejected: '#ef4444', suspended: '#a855f7' };

  return (
    <View style={S.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d0d0d" />
      <Text style={S.pageTitle}>My Documents</Text>

      {/* Status card */}
      <View style={S.statusCard}>
        <Text style={S.statusLabel}>Account Status</Text>
        <Text style={[S.statusVal, { color: STATUS_COLOR[captain?.status] || '#888' }]}>
          {STATUS_TEXT[captain?.status] || '—'}
        </Text>
        {captain?.status === 'rejected' && captain?.rejectionReason && (
          <Text style={S.rejReason}>Reason: {captain.rejectionReason}</Text>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {DOCS.map(doc => {
          const uploaded = captain?.documents?.[doc.key];
          const selected = files[doc.key];
          return (
            <View key={doc.key} style={S.docRow}>
              <View style={{ flex: 1 }}>
                <Text style={S.docLabel}>{doc.label} {doc.required && <Text style={{ color: '#ef4444' }}>*</Text>}</Text>
                <Text style={[S.docStatus, { color: uploaded ? '#22c55e' : selected ? '#FFD700' : '#555' }]}>
                  {uploaded ? '✅ Already uploaded' : selected ? `📎 ${selected.fileName || 'File selected'}` : '📤 Not uploaded'}
                </Text>
              </View>
              <TouchableOpacity style={S.pickBtn} onPress={() => pickFile(doc.key)}>
                <Text style={S.pickBtnText}>{uploaded ? 'Replace' : 'Upload'}</Text>
              </TouchableOpacity>
            </View>
          );
        })}

        {/* Vehicle info fields (text only for now) */}
        <View style={S.infoBox}>
          <Text style={S.infoTitle}>📋 Vehicle Registration</Text>
          <Text style={S.infoText}>Please add your vehicle RC, insurance and pollution documents via the support chat if not already submitted.</Text>
        </View>

        {captain?.status !== 'approved' && (
          <TouchableOpacity style={[S.submitBtn, uploading && S.submitDisabled]} onPress={handleUpload} disabled={uploading}>
            <Text style={S.submitText}>{uploading ? 'Uploading...' : 'Submit Documents →'}</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const S = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#0d0d0d', padding: 20, paddingTop: 50 },
  pageTitle:    { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 20 },
  statusCard:   { backgroundColor: '#111', borderRadius: 16, padding: 20, marginBottom: 24, borderWidth: 1, borderColor: '#1a1a1a' },
  statusLabel:  { color: '#666', fontSize: 12, marginBottom: 6 },
  statusVal:    { fontSize: 18, fontWeight: '700' },
  rejReason:    { color: '#ef4444', fontSize: 13, marginTop: 8 },
  docRow:       { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16, borderBottomWidth: 1, borderColor: '#1a1a1a' },
  docLabel:     { color: '#ccc', fontSize: 14, fontWeight: '600', marginBottom: 4 },
  docStatus:    { fontSize: 12 },
  pickBtn:      { backgroundColor: '#1a1200', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1, borderColor: '#FFD70033' },
  pickBtnText:  { color: '#FFD700', fontSize: 13, fontWeight: '600' },
  infoBox:      { backgroundColor: '#111', borderRadius: 16, padding: 18, marginVertical: 20, borderWidth: 1, borderColor: '#1a1a1a' },
  infoTitle:    { color: '#ccc', fontWeight: '700', marginBottom: 8 },
  infoText:     { color: '#666', fontSize: 13, lineHeight: 20 },
  submitBtn:    { backgroundColor: '#FFD700', borderRadius: 16, padding: 18, alignItems: 'center', marginTop: 8 },
  submitDisabled:{ opacity: 0.5 },
  submitText:   { color: '#000', fontWeight: '800', fontSize: 16 },
});
