import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ACTIVE_PROJECT_KEY = 'dict_active_project';
const FALLBACK_KEY = 'dict_active_project_fallback';

export async function setActiveProjectId(projectId: string) {
  try {
    await SecureStore.setItemAsync(ACTIVE_PROJECT_KEY, projectId);
  } catch {
    await AsyncStorage.setItem(FALLBACK_KEY, projectId);
  }
}

export async function getActiveProjectId() {
  try {
    const value = await SecureStore.getItemAsync(ACTIVE_PROJECT_KEY);
    if (value) return value;
  } catch {
    // ignore
  }
  return AsyncStorage.getItem(FALLBACK_KEY);
}

export async function clearActiveProjectId() {
  try {
    await SecureStore.deleteItemAsync(ACTIVE_PROJECT_KEY);
  } catch {
    // ignore
  }
  await AsyncStorage.removeItem(FALLBACK_KEY);
}