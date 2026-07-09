import axios from 'axios';
import { Capacitor } from '@capacitor/core';
import { useAuthStore } from '../store/authStore';
import { toast } from 'react-hot-toast';

// Determine API base URL depending on platform or environment
// Fallback to empty string for relative paths if not specified
const API_BASE_URL = Capacitor.isNativePlatform()
  ? 'http://10.0.2.2:8080' // Android emulator
  : (import.meta as any).env?.VITE_API_BASE_URL || ''; 

// Create Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor – attach JWT token if present
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor – show toast for non‑401 errors and handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config as any;
    // Show toast for server errors other than 401
    if (error?.response && error.response.status !== 401) {
      const msg = error.response.data?.message || 'Network error';
      toast.error(msg);
    }

    // Handle 401 – try to refresh token once
    if (error?.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = useAuthStore.getState().refreshToken;
      if (!refreshToken) {
        useAuthStore.getState().logout();
        return Promise.reject(error);
      }
      try {
        const refreshUrl = `${API_BASE_URL}/auth/refresh`;
        const refreshResponse = await axios.post(refreshUrl, { refreshToken });
        const { accessToken, refreshToken: newRefreshToken } = refreshResponse.data;
        useAuthStore.getState().setToken(accessToken, newRefreshToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        console.error('Refresh token failed', refreshError);
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;