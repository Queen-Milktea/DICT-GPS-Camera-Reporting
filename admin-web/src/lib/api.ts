import axios from 'axios';
import { getAdminToken } from '../features/auth/auth.store';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = getAdminToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function fileUrl(path: string) {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${baseURL}${path}`;
}