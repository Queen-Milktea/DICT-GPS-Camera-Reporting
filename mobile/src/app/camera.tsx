import React, { useEffect, useMemo } from 'react';
import { Alert, Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useAuthStore } from '../features/auth/auth.store';
import { PermissionGate } from '../components/PermissionGate';
import { ProjectSelectModal } from '../components/ProjectSelectModal';
import { StampCard } from '../components/StampCard';
import { buildStaticMapUrl } from '../utils/buildStaticMapUrl';
import { LiveTrackingMap } from '../components/LiveTrackingMap';

export default function CameraPage() {
  const { loading, profile, projects, activeProject, projectLoading, refreshProjects, selectActiveProject } = useAuthStore();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [locationPermission, requestLocationPermission] = Location.useForegroundPermissions();
  const [busy, setBusy] = React.useState(false);
  const [stampAddress, setStampAddress] = React.useState('Fetching location...');
  const [stampLat, setStampLat] = React.useState<number>(14.5995);
  const [stampLng, setStampLng] = React.useState<number>(120.9842);
  const [stampCapturedAt, setStampCapturedAt] = React.useState<string>(new Date().toISOString());
  const cameraRef = React.useRef<CameraView>(null);
  const watchRef = React.useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    if (!loading && !profile) router.replace('/login');
    if (!loading && profile?.role === 'ADMIN') router.replace('/admin-home');
  }, [loading, profile]);

  const formatReadableAddress = (r?: Location.LocationGeocodedAddress) => {
    if (!r) return 'Address unavailable';
    const streetOrBarangay = r.street || r.district || r.subregion || r.name;
    const locality = r.city || r.region;
    const country = r.country;
    return [streetOrBarangay, locality, country].filter(Boolean).join(', ');
  };

  const askPermissions = async () => {
    const cam = await requestCameraPermission();
    const loc = await requestLocationPermission();
    return cam.granted && loc.granted;
  };

  const refreshStampLocation = async () => {
    try {
      if (!locationPermission?.granted) return;
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const rev = await Location.reverseGeocodeAsync({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      const address = formatReadableAddress(rev[0]);
      setStampLat(loc.coords.latitude);
      setStampLng(loc.coords.longitude);
      setStampAddress(address);
      setStampCapturedAt(new Date().toISOString());
    } catch {
      setStampAddress('Address unavailable');
    }
  };

  const startLiveTracking = async () => {
    if (!locationPermission?.granted) return;
    if (watchRef.current) {
      watchRef.current.remove();
      watchRef.current = null;
    }

    watchRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 4000,
        distanceInterval: 3,
      },
      async (loc) => {
        setStampLat(loc.coords.latitude);
        setStampLng(loc.coords.longitude);
        setStampCapturedAt(new Date().toISOString());
        try {
          const rev = await Location.reverseGeocodeAsync({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
          setStampAddress(formatReadableAddress(rev[0]));
        } catch {
          // keep last known address
        }
      }
    );
  };

  useEffect(() => {
    refreshStampLocation();
    startLiveTracking();

    return () => {
      if (watchRef.current) {
        watchRef.current.remove();
        watchRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationPermission?.granted]);

  const onCapture = async () => {
    if (!cameraRef.current || !activeProject) return;
    try {
      setBusy(true);
      const granted = await askPermissions();
      if (!granted) {
        Alert.alert('Permissions required', 'Camera and location are required.', [
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
          { text: 'Cancel', style: 'cancel' },
        ]);
        return;
      }

      const pic = await cameraRef.current.takePictureAsync({ quality: 0.9 });
      if (!pic?.uri) throw new Error('No photo captured');

      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const rev = await Location.reverseGeocodeAsync({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      const address = formatReadableAddress(rev[0]);
      setStampLat(loc.coords.latitude);
      setStampLng(loc.coords.longitude);
      setStampAddress(address);
      setStampCapturedAt(new Date().toISOString());

      router.push({
        pathname: '/preview',
        params: {
          photoUri: pic.uri,
          lat: String(loc.coords.latitude),
          lng: String(loc.coords.longitude),
          address,
          capturedAt: new Date().toISOString(),
        },
      });
    } catch (err: any) {
      Alert.alert('Capture failed', err?.message || 'Unable to capture photo');
    } finally {
      setBusy(false);
    }
  };

  const denied = !cameraPermission?.granted || !locationPermission?.granted;
  const forceProjectModal = !!profile && profile.role === 'EMPLOYEE' && !projectLoading && !activeProject;
  const mapUrl = useMemo(() => buildStaticMapUrl(stampLat, stampLng), [stampLat, stampLng]);

  return (
    <View style={styles.container}>
      <ProjectSelectModal visible={forceProjectModal} projects={projects} onSelect={selectActiveProject} onRefresh={refreshProjects} />

      <PermissionGate
        denied={denied}
        message="Camera + location access is required to submit reports."
        action={
          <TouchableOpacity style={styles.button} onPress={askPermissions}>
            <Text style={styles.buttonText}>Grant Permissions</Text>
          </TouchableOpacity>
        }
      />

      {!denied ? (
        <>
          <CameraView style={styles.camera} facing="back" ref={cameraRef} />
          <View style={styles.topBar}>
            <Image source={require('../../assets/icons/dict-logo.png')} style={styles.logo} />
            <View style={{ flex: 1 }}>
              <Text style={styles.topTitle}>DICT Field Capture</Text>
              <Text style={styles.topSubtitle}>{activeProject ? `Project: ${activeProject.name}` : 'Project not selected'}</Text>
            </View>
          </View>
          <View style={styles.stampPanel}>
            <StampCard
              mapUrl={mapUrl}
              mapComponent={<LiveTrackingMap lat={stampLat} lng={stampLng} />}
              address={stampAddress}
              lat={stampLat}
              lng={stampLng}
              capturedAt={stampCapturedAt}
              eventType="Live Location Preview"
              employeeLabel={profile?.fullName || undefined}
            />
            <TouchableOpacity style={styles.refreshLocationButton} onPress={refreshStampLocation}>
              <Text style={styles.buttonText}>Refresh Location</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.bottomRow}>
            <TouchableOpacity style={styles.navButton} onPress={() => router.push('/my-reports')}>
              <Text style={styles.buttonText}>My Reports</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.navButton, { backgroundColor: '#2f3f6a' }]} onPress={() => router.push('/settings')}>
              <Text style={styles.buttonText}>Settings</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.captureButton, !activeProject && { opacity: 0.6 }]} onPress={onCapture} disabled={busy || !activeProject}>
              <Text style={styles.buttonText}>{busy ? 'Processing...' : activeProject ? 'Capture' : 'Select Project'}</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#041233' },
  camera: { flex: 1 },
  topBar: {
    position: 'absolute',
    top: 18,
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(2,11,31,0.78)',
    borderWidth: 1,
    borderColor: 'rgba(135,164,238,0.35)',
    borderRadius: 12,
    padding: 10,
  },
  logo: { width: 34, height: 34, borderRadius: 999 },
  topTitle: { color: '#e6efff', fontWeight: '800' },
  topSubtitle: { color: '#a5b7df', fontSize: 12 },
  stampPanel: {
    backgroundColor: '#07193f',
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(135,164,238,0.25)',
  },
  mapHint: { color: '#ffd27a', fontSize: 12, marginTop: 2 },
  refreshLocationButton: {
    marginTop: 8,
    alignSelf: 'flex-end',
    backgroundColor: '#2f3f6a',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  bottomRow: { flexDirection: 'row', gap: 8, padding: 10, backgroundColor: '#07193f' },
  navButton: { flex: 1, backgroundColor: '#334a88', alignItems: 'center', borderRadius: 8, padding: 12 },
  captureButton: { flex: 1.3, backgroundColor: '#1d55cc', alignItems: 'center', borderRadius: 8, padding: 12 },
  button: { backgroundColor: '#1d55cc', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  buttonText: { color: '#fff', fontWeight: '700' },
  pinDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#e11d48', borderWidth: 2, borderColor: '#fff' },
});


