import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Image, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { myReportsApi } from '../features/reports/reports.api';
import { ReportItem } from '../features/reports/reports.types';
import { fileUrl } from '../lib/api';
import { formatDate } from '../utils/formatDate';
import { useAuthStore } from '../features/auth/auth.store';
import { isFallbackStorage } from '../features/auth/token.storage';

export default function MyReportsPage() {
  const { profile, logout, activeProject } = useAuthStore();
  const [items, setItems] = useState<ReportItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const warning = useMemo(() => isFallbackStorage(), [refreshing]);

  const load = async () => {
    if (!profile || profile.role !== 'EMPLOYEE') return;
    setRefreshing(true);
    try {
      setItems(await myReportsApi());
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, [profile?.id, profile?.role]));

  React.useEffect(() => {
    if (!profile) router.replace('/login');
    if (profile?.role === 'ADMIN') router.replace('/admin-home');
  }, [profile]);

  const onLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <FlatList
      style={{ backgroundColor: '#041233' }}
      data={items}
      keyExtractor={(item) => item._id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} tintColor="#fff" />}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={{ gap: 8 }}>
          <Image source={require('../../assets/icons/dict-logo.png')} style={styles.logo} resizeMode="contain" />
          <Text style={styles.heading}>Signed in: {profile?.fullName} ({profile?.employeeNo || '-'})</Text>
          <Text style={styles.project}>Active Project: {activeProject?.name || 'Not selected'}</Text>
          <View style={styles.topActions}>
            <TouchableOpacity style={styles.topBtn} onPress={() => router.push('/camera')}><Text style={styles.topBtnText}>Back to Camera</Text></TouchableOpacity>
            <TouchableOpacity style={styles.topBtn} onPress={() => router.push('/settings')}><Text style={styles.topBtnText}>Settings</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.topBtn, styles.logout]} onPress={onLogout}><Text style={styles.topBtnText}>Logout</Text></TouchableOpacity>
          </View>
          {warning ? <Text style={styles.warning}>SecureStore unavailable. Using AsyncStorage fallback.</Text> : null}
        </View>
      }
      ListEmptyComponent={<Text style={{ color: '#b8caed' }}>No reports yet.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Image source={{ uri: fileUrl(item.imageUrl) }} style={styles.thumb} />
          <Text style={styles.title}>{item.eventType}</Text>
          <Text style={{ color: '#bfd2fa' }}>Project: {item.project?.name || '-'}</Text>
          <Text style={{ color: '#bfd2fa' }}>{formatDate(item.capturedAt)}</Text>
          <Text style={{ color: '#dce8ff' }}>{item.address}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 12, gap: 10 },
  logo: { width: 84, height: 84, alignSelf: 'center' },
  heading: { fontWeight: '700', color: '#e7f0ff' },
  project: { color: '#84b5ff', fontWeight: '700' },
  topActions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  topBtn: { backgroundColor: '#1d55cc', borderRadius: 8, padding: 10 },
  logout: { backgroundColor: '#b91c1c' },
  topBtnText: { color: '#fff', fontWeight: '700' },
  warning: { backgroundColor: '#3f2f0f', borderColor: '#fdba74', borderWidth: 1, borderRadius: 8, padding: 8, color: '#ffd19a' },
  card: {
    backgroundColor: 'rgba(8,27,66,0.86)',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(150,181,255,0.3)',
    gap: 4,
  },
  thumb: { width: '100%', height: 180, borderRadius: 8, backgroundColor: '#0e254d' },
  title: { fontSize: 16, fontWeight: '700', color: '#e7f0ff' },
});
