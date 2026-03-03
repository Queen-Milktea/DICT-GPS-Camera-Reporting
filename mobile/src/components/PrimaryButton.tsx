import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

export function PrimaryButton({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  return (
    <TouchableOpacity style={[styles.button, disabled && styles.disabled]} onPress={onPress} disabled={disabled}>
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#1d55cc',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#77a7ff',
  },
  disabled: { opacity: 0.7 },
  text: { color: '#fff', fontWeight: '800', letterSpacing: 0.3 },
});