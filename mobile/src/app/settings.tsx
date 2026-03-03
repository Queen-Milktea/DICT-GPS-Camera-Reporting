import React from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../features/auth/auth.store';
import { isFallbackStorage } from '../features/auth/token.storage';
import { ProjectSelectModal } from '../components/ProjectSelectModal';

export default function SettingsPage() {
  const { profile, logout, activeProject, projects, selectActiveProject, refreshProjects } = useAuthStore();
  const [showModal, setShowModal] = React.useState(false);

  const onLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <View style={styles.container}>
      <Image source={require('../../assets/icons/dict-logo.png')} style={styles.logo} resizeMode="contain" />
      <Text style={styles.title}>Settings / Profile</Text>

      <View style={styles.card}>
        <Text style={styles.row}>Full name: {profile?.fullName || '-'}</Text>
        <Text style={styles.row}>Role: {profile?.role || '-'}</Text>
        <Text style={styles.row}>Employee No: {profile?.employeeNo || '-'}</Text>
        <Text style={styles.row}>Email: {profile?.email || '-'}</Text>
        {profile?.role === 'EMPLOYEE' ? <Text style={styles.row}>Active Project: {activeProject?.name || 'Not selected'}</Text> : null}
      </View>

      {isFallbackStorage() ? (
        <View style={styles.warning}><Text style={styles.warningText}>SecureStore unavailable. Using AsyncStorage fallback.</Text></View>
      ) : null}

      {profile?.role === 'EMPLOYEE' ? (
        <TouchableOpacity style={styles.button} onPress={() => setShowModal(true)}>
          <Text style={styles.buttonText}>Change Project</Text>
        </TouchableOpacity>
      ) : null}

      {profile?.role === 'ADMIN' ? (
        <TouchableOpacity style={styles.secondary} onPress={() => router.push('/admin-home')}>
          <Text style={styles.buttonText}>Back to Admin Home</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.secondary} onPress={() => router.push('/camera')}>
          <Text style={styles.buttonText}>Back to Camera</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={[styles.button, styles.logout]} onPress={onLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => Alert.alert('Permissions', 'If camera/location permissions are denied, open app settings and allow them.')}>
        <Text style={styles.help}>Permission help</Text>
      </TouchableOpacity>

      {profile?.role === 'EMPLOYEE' ? (
        <ProjectSelectModal
          visible={showModal}
          projects={projects}
          onSelect={async (id) => {
            await selectActiveProject(id);
            setShowModal(false);
          }}
          onRefresh={refreshProjects}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 10, backgroundColor: '#041233' },
  logo: { width: 110, height: 110, alignSelf: 'center', marginTop: 4 },
  title: { fontSize: 22, fontWeight: '800', color: '#e7f0ff', textAlign: 'center' },
  card: { backgroundColor: 'rgba(8,27,66,0.86)', borderWidth: 1, borderColor: 'rgba(150,181,255,0.3)', borderRadius: 12, padding: 12, gap: 6 },
  row: { color: '#dce8ff' },
  warning: { backgroundColor: '#3f2f0f', borderColor: '#fdba74', borderWidth: 1, borderRadius: 8, padding: 10, marginTop: 8 },
  warningText: { color: '#ffd19a' },
  button: { backgroundColor: '#1d55cc', borderRadius: 8, padding: 12, alignItems: 'center', marginTop: 8 },
  secondary: { backgroundColor: '#32497f', borderRadius: 8, padding: 12, alignItems: 'center', marginTop: 2 },
  logout: { backgroundColor: '#b91c1c' },
  buttonText: { color: '#fff', fontWeight: '700' },
  help: { color: '#7fbcff', marginTop: 10, textAlign: 'center' },
});
