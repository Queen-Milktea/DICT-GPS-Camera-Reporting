import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../features/auth/auth.store';

export default function IndexPage() {
  const { loading, profile } = useAuthStore();

  useEffect(() => {
    if (loading) return;
    if (!profile) {
      router.replace('/login');
      return;
    }
    router.replace(profile.role === 'ADMIN' ? '/admin-home' : '/camera');
  }, [loading, profile]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
