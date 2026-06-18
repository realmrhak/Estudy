import axios from 'axios';
import { authStorage } from '../utils/authStorage';

const rawApiBase = import.meta.env.VITE_API_BASE?.trim();
const apiBase = rawApiBase ? rawApiBase.replace(/\/+$/, '') : '';

export const apiClient = axios.create({
  // In development, Vite proxy handles /api. In production, use VITE_API_BASE.
  baseURL: apiBase ? `${apiBase}/api` : '/api',
  // withCredentials must stay true so the backend can swap to httpOnly cookies
  // without a client-side change. See utils/authStorage.js for the migration path.
  withCredentials: true,
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = authStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (resp) => resp,
  (err) => {
    if (err.response?.status === 401) {
      authStorage.clear();
    }
    return Promise.reject(err);
  }
);

export function unwrap(promise) {
  return promise.then((r) => {
    if (r.data && r.data.ok === false) {
      throw new Error(r.data.error || 'API request failed');
    }
    return r.data?.data ?? r.data;
  });
}

export function apiError(err, fallback = 'Something went wrong') {
  return err?.response?.data?.error || err?.message || fallback;
}
