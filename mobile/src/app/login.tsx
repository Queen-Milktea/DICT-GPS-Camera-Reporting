import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../features/auth/auth.store';
import { PrimaryButton } from '../components/PrimaryButton';

type AuthMode = 'signin' | 'signup';

export default function LoginPage() {
  const { login, logout, registerEmployee, verifyEmployeeEmail, resendEmployeeVerification } = useAuthStore();

  const [employeeModalOpen, setEmployeeModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>('signin');

  const [email, setEmail] = useState('employee@dict.local');
  const [password, setPassword] = useState('Employee123!');
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [devCodeHint, setDevCodeHint] = useState('');
  const [awaitingVerification, setAwaitingVerification] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [adminEmail, setAdminEmail] = useState('admin@dict.local');
  const [adminPassword, setAdminPassword] = useState('Admin123!');
  const [adminSubmitting, setAdminSubmitting] = useState(false);
  const [adminError, setAdminError] = useState('');

  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslateY = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    if (employeeModalOpen || adminModalOpen) {
      overlayOpacity.setValue(0);
      cardTranslateY.setValue(40);
      Animated.parallel([
        Animated.timing(overlayOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(cardTranslateY, {
          toValue: 0,
          duration: 280,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [employeeModalOpen, adminModalOpen, overlayOpacity, cardTranslateY]);

  const openEmployeeModal = () => {
    setError('');
    setMode('signin');
    setEmployeeModalOpen(true);
  };

  const closeEmployeeModal = () => {
    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(cardTranslateY, {
        toValue: 35,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setEmployeeModalOpen(false);
      setMode('signin');
      setVerificationCode('');
      setDevCodeHint('');
      setAwaitingVerification(false);
      setError('');
    });
  };

  const openAdminModal = () => {
    setAdminError('');
    setAdminModalOpen(true);
  };

  const closeAdminModal = () => {
    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(cardTranslateY, {
        toValue: 35,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setAdminModalOpen(false);
      setAdminError('');
    });
  };

  const onEmployeeSignIn = async () => {
    try {
      setError('');
      setSubmitting(true);
      const loggedIn = await login(email.trim(), password);
      if (loggedIn.role !== 'EMPLOYEE') {
        await logout();
        setError('Use Admin role to sign in with this account.');
        return;
      }
      closeEmployeeModal();
      router.replace('/camera');
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || 'Unable to login';
      setError(message);
      if (Platform.OS === 'web') console.error('Login failed:', message);
    } finally {
      setSubmitting(false);
    }
  };

  const onEmployeeSignUp = async () => {
    try {
      setError('');
      if (!awaitingVerification) {
        setDevCodeHint('');
        if (!fullName.trim()) {
          setError('Full name is required');
          return;
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match');
          return;
        }

        setSubmitting(true);
        const result = await registerEmployee({ fullName: fullName.trim(), email: email.trim(), password });
        setAwaitingVerification(true);
        setVerificationCode('');
        if (result.devVerificationCode) {
          setDevCodeHint(`Dev code: ${result.devVerificationCode}`);
        }
        Alert.alert('Check your email', result.message);
      } else {
        if (!verificationCode.trim() || verificationCode.trim().length !== 6) {
          setError('Enter the 6-digit verification code');
          return;
        }
        setSubmitting(true);
        const msg = await verifyEmployeeEmail({ email: email.trim(), code: verificationCode.trim() });
        Alert.alert('Verified', msg);
        setAwaitingVerification(false);
        setVerificationCode('');
        setDevCodeHint('');
        setMode('signin');
      }
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || (awaitingVerification ? 'Unable to verify email' : 'Unable to register');
      setError(message);
      if (Platform.OS === 'web') console.error('Sign up/verify failed:', message);
    } finally {
      setSubmitting(false);
    }
  };

  const onResendCode = async () => {
    try {
      setError('');
      setSubmitting(true);
      const result = await resendEmployeeVerification(email.trim());
      Alert.alert('Verification', result.message);
      if (result.devVerificationCode) {
        setDevCodeHint(`Dev code: ${result.devVerificationCode}`);
      }
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || 'Unable to resend code';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const onAdminSignIn = async () => {
    try {
      setAdminError('');
      setAdminSubmitting(true);
      const loggedIn = await login(adminEmail.trim(), adminPassword);
      if (loggedIn.role !== 'ADMIN') {
        await logout();
        setAdminError('This account is not an admin account.');
        return;
      }
      closeAdminModal();
      router.replace('/admin-home');
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || 'Unable to login';
      setAdminError(message);
    } finally {
      setAdminSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.glowA} />
      <View style={styles.glowB} />

      <View style={styles.card}>
        <Image source={require('../../assets/icons/dict-logo.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>DICT GPS Camera Reporting</Text>
        <Text style={styles.subtitle}>Select your role to continue</Text>

        <View style={styles.roleRow}>
          <TouchableOpacity style={styles.roleCard} onPress={openEmployeeModal}>
            <Text style={styles.roleTitle}>Employee</Text>
            <Text style={styles.roleText}>Sign in or sign up to submit reports</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.roleCard, styles.roleCardSecondary]} onPress={openAdminModal}>
            <Text style={styles.roleTitle}>Admin</Text>
            <Text style={styles.roleText}>Sign in as admin on mobile</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Modal transparent visible={employeeModalOpen} animationType="none" onRequestClose={closeEmployeeModal}>
        <Animated.View style={[styles.modalOverlay, { opacity: overlayOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeEmployeeModal} />

          <Animated.View style={[styles.modalCard, { transform: [{ translateY: cardTranslateY }] }]}>
            <View style={styles.segmentRow}>
              <TouchableOpacity style={[styles.segmentButton, mode === 'signin' && styles.segmentButtonActive]} onPress={() => setMode('signin')}>
                <Text style={[styles.segmentText, mode === 'signin' && styles.segmentTextActive]}>Sign In</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.segmentButton, mode === 'signup' && styles.segmentButtonActive]} onPress={() => setMode('signup')}>
                <Text style={[styles.segmentText, mode === 'signup' && styles.segmentTextActive]}>Sign Up</Text>
              </TouchableOpacity>
            </View>

            {mode === 'signup' ? (
              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Full Name"
                placeholderTextColor="#9bb1d6"
              />
            ) : null}

            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              placeholder="Email"
              placeholderTextColor="#9bb1d6"
            />

            {mode === 'signin' || mode === 'signup' ? (
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="Password"
                placeholderTextColor="#9bb1d6"
              />
            ) : null}

            {mode === 'signup' && !awaitingVerification ? (
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                placeholder="Confirm Password"
                placeholderTextColor="#9bb1d6"
              />
            ) : null}

            {mode === 'signup' && awaitingVerification ? (
              <>
                <TextInput
                  style={styles.input}
                  value={verificationCode}
                  onChangeText={setVerificationCode}
                  keyboardType="number-pad"
                  placeholder="6-digit verification code"
                  placeholderTextColor="#9bb1d6"
                  maxLength={6}
                />
                {devCodeHint ? <Text style={styles.devHint}>{devCodeHint}</Text> : null}
                <TouchableOpacity style={styles.linkBtn} onPress={onResendCode} disabled={submitting}>
                  <Text style={styles.linkText}>Resend verification code</Text>
                </TouchableOpacity>
              </>
            ) : null}

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <PrimaryButton
              title={
                submitting
                  ? mode === 'signin'
                    ? 'Signing in...'
                    : awaitingVerification
                    ? 'Verifying...'
                    : 'Signing up...'
                  : mode === 'signin'
                  ? 'Sign In as Employee'
                  : awaitingVerification
                  ? 'Verify Email'
                  : 'Create Employee Account'
              }
              onPress={mode === 'signin' ? onEmployeeSignIn : onEmployeeSignUp}
              disabled={submitting}
            />

            <TouchableOpacity onPress={closeEmployeeModal} style={styles.cancelButton}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </Modal>

      <Modal transparent visible={adminModalOpen} animationType="none" onRequestClose={closeAdminModal}>
        <Animated.View style={[styles.modalOverlay, { opacity: overlayOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeAdminModal} />

          <Animated.View style={[styles.modalCard, { transform: [{ translateY: cardTranslateY }] }]}>
            <Text style={styles.adminTitle}>Admin Sign In</Text>
            <TextInput
              style={styles.input}
              value={adminEmail}
              onChangeText={setAdminEmail}
              autoCapitalize="none"
              placeholder="Admin Email"
              placeholderTextColor="#9bb1d6"
            />
            <TextInput
              style={styles.input}
              value={adminPassword}
              onChangeText={setAdminPassword}
              secureTextEntry
              placeholder="Password"
              placeholderTextColor="#9bb1d6"
            />
            {adminError ? <Text style={styles.error}>{adminError}</Text> : null}
            <PrimaryButton title={adminSubmitting ? 'Signing in...' : 'Sign In as Admin'} onPress={onAdminSignIn} disabled={adminSubmitting} />
            <TouchableOpacity onPress={closeAdminModal} style={styles.cancelButton}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#041233', justifyContent: 'center', padding: 20 },
  glowA: { position: 'absolute', top: -60, left: -40, width: 260, height: 260, backgroundColor: 'rgba(44,117,255,0.35)', borderRadius: 999 },
  glowB: { position: 'absolute', bottom: -70, right: -30, width: 240, height: 240, backgroundColor: 'rgba(53,212,255,0.22)', borderRadius: 999 },
  card: {
    backgroundColor: 'rgba(8, 27, 66, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(150, 181, 255, 0.3)',
    borderRadius: 16,
    padding: 18,
    gap: 12,
  },
  logo: { width: 120, height: 120, alignSelf: 'center' },
  title: { fontSize: 22, fontWeight: '800', textAlign: 'center', color: '#e7f0ff' },
  subtitle: { textAlign: 'center', color: '#9bb1d6', marginBottom: 4 },
  roleRow: { gap: 10 },
  roleCard: {
    borderWidth: 1,
    borderColor: 'rgba(119, 167, 255, 0.4)',
    borderRadius: 12,
    padding: 14,
    backgroundColor: 'rgba(13, 41, 96, 0.8)',
  },
  roleCardSecondary: { backgroundColor: 'rgba(9, 30, 73, 0.75)' },
  roleTitle: { color: '#fff', fontWeight: '800', fontSize: 16, marginBottom: 3 },
  roleText: { color: '#b9cff5', fontSize: 13 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(1,8,21,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: 'rgba(8, 27, 66, 0.97)',
    borderWidth: 1,
    borderColor: 'rgba(150, 181, 255, 0.34)',
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(4, 18, 51, 0.85)',
    borderRadius: 10,
    padding: 4,
    marginBottom: 4,
  },
  segmentButton: { flex: 1, borderRadius: 8, paddingVertical: 9, alignItems: 'center' },
  segmentButtonActive: { backgroundColor: '#1d55cc' },
  segmentText: { color: '#9bb1d6', fontWeight: '700', fontSize: 12 },
  segmentTextActive: { color: '#fff' },
  adminTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 2, textAlign: 'center' },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(150, 181, 255, 0.35)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#fff',
    backgroundColor: 'rgba(4, 18, 51, 0.8)',
  },
  error: { color: '#ff9aa8', fontWeight: '700' },
  devHint: { color: '#ffd27a', fontSize: 12 },
  linkBtn: { alignItems: 'flex-start' },
  linkText: { color: '#9fc4ff', fontWeight: '700' },
  cancelButton: { alignItems: 'center', paddingVertical: 8 },
  cancelText: { color: '#9bb1d6', fontWeight: '700' },
});
