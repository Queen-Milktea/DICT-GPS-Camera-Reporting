import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Image, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAuthStore } from '../features/auth/auth.store';
import { fetchAdminReports, AdminReport } from '../features/admin/admin.api';
import { fileUrl } from '../lib/api';
import { formatDate } from '../utils/formatDate';

export default function AdminReportsPage() {
  const { profile } = useAuthStore();
  const [items, setItems] = useState<AdminReport[]>([]);
  const [employeeQ, setEmployeeQ] = useState('');
  const [eventType, setEventType] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!profile) router.replace('/login');
    if (profile && profile.role !== 'ADMIN') router.replace('/camera');
  }, [profile]);

  const load = async () => {
    setRefreshing(true);
    try {
      setError('');
      const next = await fetchAdminReports({
        employeeQ: employeeQ.trim() || undefined,
        eventType: eventType.trim() || undefined,
      });
      setItems(next);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load reports');
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  return (
    <FlatList
      style={{ backgroundColor: '#041233' }}
      data={items}
      keyExtractor={(item) => item._id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} tintColor="#fff" />}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={{ gap: 8 }}>
          <Text style={styles.heading}>Admin Reports</Text>
          <View style={styles.row}>
            <TextInput
              value={employeeQ}
              onChangeText={setEmployeeQ}
              placeholder="Employee name/no/email"
              placeholderTextColor="#9bb1d6"
              style={[styles.input, { flex: 1 }]}
            />
          </View>
          <View style={styles.row}>
            <TextInput
              value={eventType}
              onChangeText={setEventType}
              placeholder="Event type"
              placeholderTextColor="#9bb1d6"
              style={[styles.input, { flex: 1 }]}
            />
            <TouchableOpacity style={styles.filterBtn} onPress={load}>
              <Text style={styles.filterBtnText}>Filter</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/admin-home')}>
            <Text style={styles.filterBtnText}>Back</Text>
          </TouchableOpacity>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      }
      ListEmptyComponent={<Text style={{ color: '#b8caed' }}>No reports found.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Image source={{ uri: fileUrl(item.imageUrl) }} style={styles.thumb} />
          <Text style={styles.title}>{item.eventType}</Text>
          <Text style={styles.text}>Project: {item.project?.name || '-'}</Text>
          <Text style={styles.text}>By: {item.employee?.fullName} ({item.employee?.employeeNo})</Text>
          <Text style={styles.text}>{formatDate(item.capturedAt)}</Text>
          <Text style={styles.text}>{item.address}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 12, gap: 10 },
  heading: { color: '#e7f0ff', fontSize: 21, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 8 },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(150,181,255,0.35)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: '#0a214f',
    color: '#fff',
  },
  filterBtn: { backgroundColor: '#1d55cc', borderRadius: 8, paddingHorizontal: 14, justifyContent: 'center' },
  backBtn: { backgroundColor: '#2f3f6a', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center' },
  filterBtnText: { color: '#fff', fontWeight: '700' },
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
  text: { color: '#dce8ff' },
  error: { color: '#ff9aa8', fontWeight: '700' },
});
