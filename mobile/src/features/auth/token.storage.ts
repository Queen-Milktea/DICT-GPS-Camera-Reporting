import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'dict_token';
const FALLBACK_KEY = 'dict_token_fallback';
let fallback = false;

export async function setToken(token: string) {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    fallback = false;
  } catch {
    await AsyncStorage.setItem(FALLBACK_KEY, token);
    fallback = true;
  }
}

export async function getToken() {
  try {
    const t = await SecureStore.getItemAsync(TOKEN_KEY);
    if (t) {
      fallback = false;
      return t;
    }
  } catch {
    // ignore
  }
  const ft = await AsyncStorage.getItem(FALLBACK_KEY);
  fallback = !!ft;
  return ft;
}

export async function clearToken() {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    // ignore
  }
  await AsyncStorage.removeItem(FALLBACK_KEY);
  fallback = false;
}

export function isFallbackStorage() {
  return fallback;
}