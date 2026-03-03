import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'dict_token';
const FALLBACK_KEY = 'dict_token_fallback';

let usingFallback = false;

export async function setToken(token: string) {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    usingFallback = false;
  } catch {
    await AsyncStorage.setItem(FALLBACK_KEY, token);
    usingFallback = true;
  }
}

export async function getToken() {
  try {
    const secureToken = await SecureStore.getItemAsync(TOKEN_KEY);
    if (secureToken) {
      usingFallback = false;
      return secureToken;
    }
  } catch {
    // ignore
  }

  const fallbackToken = await AsyncStorage.getItem(FALLBACK_KEY);
  if (fallbackToken) {
    usingFallback = true;
  }
  return fallbackToken;
}

export async function clearToken() {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    // ignore
  }
  await AsyncStorage.removeItem(FALLBACK_KEY);
  usingFallback = false;
}

export function isUsingFallbackStorage() {
  return usingFallback;
}