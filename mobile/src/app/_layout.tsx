import React from 'react';
import { Stack } from 'expo-router';
import { AuthProvider } from '../features/auth/auth.store';

export default function Layout() {
  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#061538' },
          headerTintColor: '#e7f0ff',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: '#041233' },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: 'Sign In' }} />
        <Stack.Screen name="camera" options={{ title: 'Camera' }} />
        <Stack.Screen name="preview" options={{ title: 'Preview & Submit' }} />
        <Stack.Screen name="my-reports" options={{ title: 'My Reports' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="admin-home" options={{ title: 'Admin Home' }} />
        <Stack.Screen name="admin-reports" options={{ title: 'Admin Reports' }} />
        <Stack.Screen name="admin-employees" options={{ title: 'Admin Employees' }} />
        <Stack.Screen name="admin-projects" options={{ title: 'Admin Projects' }} />
      </Stack>
    </AuthProvider>
  );
}
