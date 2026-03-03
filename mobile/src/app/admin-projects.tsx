import React, { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../features/auth/auth.store';
import {
  AdminProject,
  createAdminProject,
  deleteAdminProject,
  fetchAdminProjects,
  updateAdminProject,
} from '../features/admin/admin.api';

export default function AdminProjectsPage() {
  const { profile } = useAuthStore();
  const [items, setItems] = useState<AdminProject[]>([]);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!profile) router.replace('/login');
    if (profile && profile.role !== 'ADMIN') router.replace('/camera');
  }, [profile]);

  const load = async () => {
    try {
      setError('');
      setItems(await fetchAdminProjects());
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load projects');
    }
  };
  useEffect(() => { load(); }, []);

  const onCreate = async () => {
    if (!name.trim()) return;
    try {
      await createAdminProject({ name: name.trim(), code: code.trim() || undefined, description: description.trim(), isActive: true });
      setName('');
      setCode('');
      setDescription('');
      await load();
    } catch (err: any) {
      Alert.alert('Create failed', err?.response?.data?.message || 'Unable to create project');
    }
  };

  return (
    <FlatList
      style={{ backgroundColor: '#041233' }}
      data={items}
      keyExtractor={(item) => item._id}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={{ gap: 8 }}>
          <Text style={styles.heading}>Admin Projects</Text>
          <TextInput value={name} onChangeText={setName} placeholder="Project name" placeholderTextColor="#9bb1d6" style={styles.input} />
          <TextInput value={code} onChangeText={setCode} placeholder="Code (optional)" placeholderTextColor="#9bb1d6" style={styles.input} />
          <TextInput value={description} onChangeText={setDescription} placeholder="Description" placeholderTextColor="#9bb1d6" style={styles.input} />
          <View style={styles.row}>
            <TouchableOpacity style={styles.createBtn} onPress={onCreate}><Text style={styles.btnText}>Create Project</Text></TouchableOpacity>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/admin-home')}><Text style={styles.btnText}>Back</Text></TouchableOpacity>
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      }
      renderItem={({ item }) => <ProjectRow item={item} onChanged={load} />}
    />
  );
}

function ProjectRow({ item, onChanged }: { item: AdminProject; onChanged: () => Promise<void> }) {
  const [name, setName] = useState(item.name);
  const [code, setCode] = useState(item.code || '');
  const [description, setDescription] = useState(item.description || '');
  const [isActive, setIsActive] = useState(item.isActive);
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    setSaving(true);
    try {
      await updateAdminProject(item._id, { name: name.trim(), code: code.trim() || undefined, description: description.trim(), isActive });
      await onChanged();
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    try {
      await deleteAdminProject(item._id);
      await onChanged();
    } catch (err: any) {
      Alert.alert('Delete failed', err?.response?.data?.message || 'Unable to delete project');
    }
  };

  return (
    <View style={styles.card}>
      <TextInput value={name} onChangeText={setName} style={styles.input} placeholderTextColor="#9bb1d6" />
      <TextInput value={code} onChangeText={setCode} style={styles.input} placeholderTextColor="#9bb1d6" />
      <TextInput value={description} onChangeText={setDescription} style={styles.input} placeholderTextColor="#9bb1d6" />
      <View style={styles.row}>
        <Text style={styles.meta}>Active</Text>
        <Switch value={isActive} onValueChange={setIsActive} />
      </View>
      <View style={styles.row}>
        <TouchableOpacity style={styles.saveBtn} onPress={onSave} disabled={saving}><Text style={styles.btnText}>{saving ? 'Saving...' : 'Save'}</Text></TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}><Text style={styles.btnText}>Delete</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { padding: 12, gap: 10 },
  heading: { color: '#e7f0ff', fontSize: 21, fontWeight: '800' },
  input: { borderWidth: 1, borderColor: 'rgba(150,181,255,0.35)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 10, backgroundColor: '#0a214f', color: '#fff' },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  createBtn: { flex: 1, backgroundColor: '#1d55cc', borderRadius: 8, padding: 12, alignItems: 'center' },
  backBtn: { flex: 1, backgroundColor: '#2f3f6a', borderRadius: 8, padding: 12, alignItems: 'center' },
  saveBtn: { flex: 1, backgroundColor: '#1d55cc', borderRadius: 8, padding: 10, alignItems: 'center' },
  deleteBtn: { flex: 1, backgroundColor: '#b91c1c', borderRadius: 8, padding: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700' },
  card: { backgroundColor: 'rgba(8,27,66,0.86)', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: 'rgba(150,181,255,0.3)', gap: 8 },
  meta: { color: '#dce8ff' },
  error: { color: '#ff9aa8', fontWeight: '700' },
});
