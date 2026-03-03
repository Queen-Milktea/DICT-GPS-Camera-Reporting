import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function PermissionGate({
  denied,
  message,
  action,
}: {
  denied: boolean;
  message: string;
  action: React.ReactNode;
}) {
  if (!denied) return null;
  return (
    <View style={styles.container}>
      <Text style={styles.message}>{message}</Text>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16, gap: 10 },
  message: { textAlign: 'center' },
});