import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { formatDate } from '../utils/formatDate';

export function StampCard({
  mapUrl,
  address,
  lat,
  lng,
  capturedAt,
  eventType,
  employeeLabel,
  mapComponent,
}: {
  mapUrl: string | null;
  address: string;
  lat: number;
  lng: number;
  capturedAt: string;
  eventType: string;
  employeeLabel?: string;
  mapComponent?: React.ReactNode;
}) {
  return (
    <View style={styles.container}>
      {mapComponent ? (
        <View style={styles.map}>{mapComponent}</View>
      ) : mapUrl ? (
        <Image source={{ uri: mapUrl }} style={styles.map} />
      ) : (
        <View style={[styles.map, styles.placeholder]}>
          <Text style={styles.placeholderText}>Map preview unavailable</Text>
        </View>
      )}
      <Text style={styles.text}>Event: {eventType}</Text>
      <Text style={styles.text}>Address (Street/Barangay): {address}</Text>
      <Text style={styles.text}>Latitude/Longitude: {lat.toFixed(6)}, {lng.toFixed(6)}</Text>
      <Text style={styles.text}>Date & Time: {formatDate(capturedAt)}</Text>
      {employeeLabel ? <Text style={styles.text}>Employee Name: {employeeLabel}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: 'rgba(0,0,0,0.72)', padding: 10, borderTopLeftRadius: 12, borderTopRightRadius: 12, gap: 4 },
  map: { width: '100%', height: 120, borderRadius: 8, marginBottom: 6, overflow: 'hidden' },
  placeholder: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#2f2f2f' },
  placeholderText: { color: '#d1d5db', fontSize: 12 },
  text: { color: 'white', fontSize: 12 },
});
