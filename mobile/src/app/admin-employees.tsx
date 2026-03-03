import React, { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../features/auth/auth.store';
import {
  AdminEmployee,
  AdminProject,
  assignAdminEmployeeProjects,
  createAdminEmployee,
  fetchAdminEmployees,
  fetchAdminProjects,
} from '../features/admin/admin.api';

export default function AdminEmployeesPage() {
  const { profile } = useAuthStore();
  const [items, setItems] = useState<AdminEmployee[]>([]);
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [search, setSearch] = useState('');

  const [employeeNo, setEmployeeNo] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedCreateProjects, setSelectedCreateProjects] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!profile) router.replace('/login');
    if (profile && profile.role !== 'ADMIN') router.replace('/camera');
  }, [profile]);

  const load = async () => {
    setLoading(true);
    try {
      setError('');
      const [emps, projs] = await Promise.all([fetchAdminEmployees(search || undefined), fetchAdminProjects()]);
      setItems(emps);
      setProjects(projs);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load employees/projects');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const onCreate = async () => {
    if (!employeeNo.trim() || !fullName.trim() || !email.trim()) return;
    try {
      const result = await createAdminEmployee({
        employeeNo: employeeNo.trim(),
        fullName: fullName.trim(),
        email: email.trim(),
        password: password.trim() || undefined,
        assignedProjectIds: selectedCreateProjects,
      });
      if (result.tempPassword) {
        Alert.alert('Employee created', `Generated temp password: ${result.tempPassword}`);
      } else {
        Alert.alert('Employee created', 'Employee account successfully created.');
      }
      setEmployeeNo('');
      setFullName('');
      setEmail('');
      setPassword('');
      setSelectedCreateProjects([]);
      await load();
    } catch (err: any) {
      Alert.alert('Create failed', err?.response?.data?.message || 'Unable to create employee');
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
          <Text style={styles.heading}>Admin Employees</Text>
          <TextInput value={employeeNo} onChangeText={setEmployeeNo} placeholder="Employee No" placeholderTextColor="#9bb1d6" style={styles.input} />
          <TextInput value={fullName} onChangeText={setFullName} placeholder="Full Name" placeholderTextColor="#9bb1d6" style={styles.input} />
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" placeholder="Email" placeholderTextColor="#9bb1d6" style={styles.input} />
          <TextInput value={password} onChangeText={setPassword} placeholder="Password (optional)" placeholderTextColor="#9bb1d6" style={styles.input} secureTextEntry />
          <Text style={styles.meta}>Assign projects on create:</Text>
          <ProjectPicker projects={projects} selected={selectedCreateProjects} setSelected={setSelectedCreateProjects} />
          <View style={styles.row}>
            <TouchableOpacity style={styles.createBtn} onPress={onCreate}><Text style={styles.btnText}>Create Employee</Text></TouchableOpacity>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/admin-home')}><Text style={styles.btnText}>Back</Text></TouchableOpacity>
          </View>
          <View style={styles.row}>
            <TextInput value={search} onChangeText={setSearch} placeholder="Search employee" placeholderTextColor="#9bb1d6" style={[styles.input, { flex: 1 }]} />
            <TouchableOpacity style={styles.searchBtn} onPress={load}><Text style={styles.btnText}>Search</Text></TouchableOpacity>
          </View>
          {loading ? <Text style={styles.meta}>Loading...</Text> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      }
      renderItem={({ item }) => (
        <EmployeeCard employee={item} projects={projects} onSaved={load} />
      )}
    />
  );
}

function ProjectPicker({
  projects,
  selected,
  setSelected,
}: {
  projects: AdminProject[];
  selected: string[];
  setSelected: (ids: string[]) => void;
}) {
  const toggle = (id: string) => {
    if (selected.includes(id)) setSelected(selected.filter((x) => x !== id));
    else setSelected([...selected, id]);
  };

  return (
    <View style={styles.wrap}>
      {projects.map((p) => (
        <TouchableOpacity key={p._id} onPress={() => toggle(p._id)} style={[styles.chip, selected.includes(p._id) && styles.chipOn]}>
          <Text style={[styles.chipText, selected.includes(p._id) && styles.chipTextOn]}>{p.name}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function EmployeeCard({
  employee,
  projects,
  onSaved,
}: {
  employee: AdminEmployee;
  projects: AdminProject[];
  onSaved: () => Promise<void>;
}) {
  const [selected, setSelected] = useState<string[]>((employee.assignedProjects || []).map((p) => p._id));
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    setSaving(true);
    try {
      await assignAdminEmployeeProjects(employee._id, selected);
      await onSaved();
    } catch (err: any) {
      Alert.alert('Save failed', err?.response?.data?.message || 'Unable to assign projects');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{employee.fullName} ({employee.employeeNo})</Text>
      <Text style={styles.meta}>{employee.email}</Text>
      <Text style={styles.meta}>Assigned: {(employee.assignedProjects || []).map((p) => p.name).join(', ') || '-'}</Text>
      <ProjectPicker projects={projects} selected={selected} setSelected={setSelected} />
      <TouchableOpacity style={styles.saveBtn} onPress={onSave} disabled={saving}>
        <Text style={styles.btnText}>{saving ? 'Saving...' : 'Save Project Assignment'}</Text>
      </TouchableOpacity>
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
  searchBtn: { backgroundColor: '#1d55cc', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12 },
  btnText: { color: '#fff', fontWeight: '700' },
  card: { backgroundColor: 'rgba(8,27,66,0.86)', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: 'rgba(150,181,255,0.3)', gap: 8 },
  title: { fontSize: 15, color: '#e7f0ff', fontWeight: '700' },
  meta: { color: '#bfd2fa', fontSize: 12 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { borderRadius: 100, borderWidth: 1, borderColor: 'rgba(150,181,255,0.35)', paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#0a214f' },
  chipOn: { backgroundColor: '#1d55cc', borderColor: '#77a7ff' },
  chipText: { color: '#dce8ff', fontSize: 12 },
  chipTextOn: { color: '#fff' },
  saveBtn: { backgroundColor: '#1d55cc', borderRadius: 8, padding: 10, alignItems: 'center' },
  error: { color: '#ff9aa8', fontWeight: '700' },
});
