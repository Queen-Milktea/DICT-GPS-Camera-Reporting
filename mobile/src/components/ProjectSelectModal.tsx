import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProjectSummary } from '../features/auth/auth.api';

export function ProjectSelectModal({
  visible,
  projects,
  onSelect,
  onRefresh,
}: {
  visible: boolean;
  projects: ProjectSummary[];
  onSelect: (projectId: string) => void;
  onRefresh: () => void;
}) {
  return (
    <Modal visible={visible} animationType="fade" transparent statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>Select Active Project</Text>
          <Text style={styles.subtitle}>Choose your assigned project to continue.</Text>

          {projects.length === 0 ? (
            <>
              <Text style={styles.empty}>No assigned projects found. Contact your admin.</Text>
              <Pressable style={styles.button} onPress={onRefresh}><Text style={styles.buttonText}>Refresh</Text></Pressable>
            </>
          ) : (
            <ScrollView style={{ maxHeight: 260 }}>
              {projects.map((project) => (
                <Pressable key={project._id} style={styles.projectItem} onPress={() => onSelect(project._id)}>
                  <Text style={styles.projectName}>{project.name}</Text>
                  <Text style={styles.projectMeta}>{project.code || 'No code'}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(1,8,21,0.72)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  card: {
    width: '100%',
    borderRadius: 14,
    backgroundColor: 'rgba(8, 27, 66, 0.97)',
    borderWidth: 1,
    borderColor: 'rgba(150, 181, 255, 0.36)',
    padding: 16,
    gap: 8,
  },
  title: { fontSize: 18, fontWeight: '800', color: '#e7f0ff' },
  subtitle: { color: '#9bb1d6' },
  empty: { marginVertical: 10, color: '#dce8ff' },
  button: { backgroundColor: '#1d55cc', borderRadius: 8, alignItems: 'center', padding: 10 },
  buttonText: { color: '#fff', fontWeight: '700' },
  projectItem: {
    borderWidth: 1,
    borderColor: 'rgba(150, 181, 255, 0.35)',
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
    backgroundColor: 'rgba(4, 18, 51, 0.75)',
  },
  projectName: { fontWeight: '700', color: '#e7f0ff' },
  projectMeta: { color: '#9bb1d6', marginTop: 2 },
});