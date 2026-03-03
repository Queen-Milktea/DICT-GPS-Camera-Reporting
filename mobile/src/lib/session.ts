import { api } from './api';
import { clearToken, setToken } from './authStorage';
import { AuthProfile } from '../types';

export async function loginSession(email: string, password: string) {
  const { data } = await api.post('/auth/login', { email, password });
  await setToken(data.token);
  return data as { token: string; role: 'ADMIN' | 'EMPLOYEE'; profile: AuthProfile };
}

export async function fetchMe() {
  const { data } = await api.get('/auth/me');
  return data.profile as AuthProfile;
}

export async function logoutSession() {
  await clearToken();
}