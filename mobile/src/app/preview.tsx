import React, { useMemo, useRef, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import ViewShot from 'react-native-view-shot';
import Constants from 'expo-constants';
import { StampCard } from '../components/StampCard';
import { useAuthStore } from '../features/auth/auth.store';
import { uploadReport } from '../features/reports/reports.api';
import { DEFAULT_EVENT_TYPES } from '../lib/constants';
import { buildStaticMapUrl } from '../utils/buildStaticMapUrl';
import { createStampedImage } from '../utils/createStampedImage';
import { PrimaryButton } from '../components/PrimaryButton';

export default function PreviewPage() {
  const params = useLocalSearchParams<{ photoUri: string; lat: string; lng: string; address: string; capturedAt: string }>();
  const { profile, activeProject } = useAuthStore();
  const shotRef = useRef<ViewShot>(null);

  const [eventType, setEventType] = useState(DEFAULT_EVENT_TYPES[0]);
  const [customEventType, setCustomEventType] = useState('');
  const [description, setDescription] = useState('');
  const [includeEmployee, setIncludeEmployee] = useState(true);
  const [saveLocal, setSaveLocal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const isExpoGo = Constants.appOwnership === 'expo';

  const lat = Number(params.lat);
  const lng = Number(params.lng);
  const mapUrl = useMemo(() => buildStaticMapUrl(lat, lng), [lat, lng]);
  const finalEventType = eventType === 'Others' ? (customEventType.trim() || 'Others') : eventType;
  const employeeLabel = includeEmployee ? (profile?.fullName || undefined) : undefined;

  React.useEffect(() => {
    if (!profile) router.replace('/login');
    if (profile?.role === 'ADMIN') router.replace('/admin-home');
  }, [profile]);

  const onSubmit = async () => {
    if (!activeProject?._id) {
      Alert.alert('Project Required', 'Please select an active project first.');
      router.replace('/camera');
      return;
    }

    try {
      setSubmitting(true);
      const stampedUri = await createStampedImage(shotRef as any);

      if (saveLocal && !isExpoGo) {
        const MediaLibrary = require('expo-media-library');
        const p = await MediaLibrary.requestPermissionsAsync();
        if (p.granted) await MediaLibrary.saveToLibraryAsync(stampedUri);
      }

      await uploadReport({
        projectId: activeProject._id,
        eventType: finalEventType,
        description,
        lat,
        lng,
        address: String(params.address),
        capturedAt: String(params.capturedAt),
        imageFile: { uri: stampedUri, name: `report-${Date.now()}.jpg`, type: 'image/jpeg' },
      });

      Alert.alert('Success', 'Report submitted successfully', [{ text: 'OK', onPress: () => router.replace('/my-reports') }]);
    } catch (err: any) {
      Alert.alert('Submit failed', err?.response?.data?.message || 'Unable to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: '#041233' }} contentContainerStyle={styles.container}>
      <Text style={styles.projectBadge}>Active Project: {activeProject?.name || 'Not selected'}</Text>
      <ViewShot ref={shotRef} style={styles.shotContainer}>
        <Image source={{ uri: params.photoUri }} style={styles.photo} />
        <View style={styles.overlay}>
          <StampCard
            mapUrl={mapUrl}
            address={String(params.address || 'Address unavailable')}
            lat={lat}
            lng={lng}
            capturedAt={String(params.capturedAt)}
            eventType={finalEventType}
            employeeLabel={employeeLabel}
          />
        </View>
      </ViewShot>

      <Text style={styles.sectionLabel}>Event Type</Text>
      <View style={styles.rowWrap}>
        {DEFAULT_EVENT_TYPES.map((type) => (
          <TouchableOpacity key={type} style={[styles.chip, eventType === type && styles.chipActive]} onPress={() => setEventType(type)}>
            <Text style={[styles.chipText, eventType === type && styles.chipTextActive]}>{type}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {eventType === 'Others' ? (
        <TextInput value={customEventType} onChangeText={setCustomEventType} placeholder="Custom event type" placeholderTextColor="#9bb1d6" style={styles.input} />
      ) : null}

      <Text style={styles.sectionLabel}>Description (optional)</Text>
      <TextInput value={description} onChangeText={setDescription} placeholder="Details" placeholderTextColor="#9bb1d6" style={[styles.input, styles.multiline]} multiline />

      <View style={styles.toggleRow}><Text style={styles.toggleText}>Include employee on stamp</Text><Switch value={includeEmployee} onValueChange={setIncludeEmployee} /></View>
      <View style={styles.toggleRow}>
        <Text style={styles.toggleText}>Save stamped copy locally</Text>
        <Switch value={saveLocal && !isExpoGo} onValueChange={setSaveLocal} disabled={isExpoGo} />
      </View>
      {isExpoGo ? <Text style={styles.hintText}>Local save is disabled in Expo Go. Use a development build to enable it.</Text> : null}

      <PrimaryButton title={submitting ? 'Submitting...' : 'Submit Report'} onPress={onSubmit} disabled={submitting} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12, gap: 10 },
  projectBadge: { backgroundColor: 'rgba(29,85,204,0.35)', color: '#dce8ff', padding: 8, borderRadius: 8, fontWeight: '700', borderWidth: 1, borderColor: 'rgba(150,181,255,0.3)' },
  shotContainer: { borderRadius: 12, overflow: 'hidden', backgroundColor: '#0a214f' },
  photo: { width: '100%', height: 430 },
  overlay: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  sectionLabel: { fontWeight: '700', marginTop: 6, color: '#e7f0ff' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 100, borderWidth: 1, borderColor: 'rgba(150,181,255,0.35)', paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#0a214f' },
  chipActive: { backgroundColor: '#1d55cc', borderColor: '#77a7ff' },
  chipText: { color: '#dce8ff' },
  chipTextActive: { color: '#fff' },
  input: { borderWidth: 1, borderColor: 'rgba(150,181,255,0.35)', borderRadius: 8, padding: 10, color: '#fff', backgroundColor: '#0a214f' },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toggleText: { color: '#dce8ff' },
  hintText: { color: '#9bb1d6', fontSize: 12 },
});
