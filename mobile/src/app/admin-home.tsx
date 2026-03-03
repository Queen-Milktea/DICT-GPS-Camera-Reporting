import React, { useEffect } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../features/auth/auth.store';

export default function AdminHomePage() {
  const { profile, logout } = useAuthStore();

  useEffect(() => {
    if (!profile) router.replace('/login');
    if (profile && profile.role !== 'ADMIN') router.replace('/camera');
  }, [profile]);

  const onLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <View style={styles.container}>
      <Image source={require('../../assets/icons/dict-logo.png')} style={styles.logo} resizeMode="contain" />
      <Text style={styles.title}>Admin Mobile Dashboard</Text>
      <Text style={styles.subtitle}>{profile?.fullName || '-'}</Text>

      <TouchableOpacity style={styles.button} onPress={() => router.push('/admin-reports')}>
        <Text style={styles.buttonText}>Reports</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={() => router.push('/admin-employees')}>
        <Text style={styles.buttonText}>Employees</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={() => router.push('/admin-projects')}>
        <Text style={styles.buttonText}>Projects</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondary} onPress={() => Alert.alert('Tip', 'Use Admin Web for richer table tools.')}>
        <Text style={styles.buttonText}>Admin Web Tip</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.button, styles.logout]} onPress={onLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#041233', padding: 16, gap: 10 },
  logo: { width: 96, height: 96, alignSelf: 'center' },
  title: { color: '#e7f0ff', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: '#9bb1d6', textAlign: 'center', marginBottom: 8 },
  button: { backgroundColor: '#1d55cc', borderRadius: 10, padding: 12, alignItems: 'center' },
  secondary: { backgroundColor: '#32497f', borderRadius: 10, padding: 12, alignItems: 'center' },
  logout: { backgroundColor: '#b91c1c', marginTop: 6 },
  buttonText: { color: '#fff', fontWeight: '700' },
});

