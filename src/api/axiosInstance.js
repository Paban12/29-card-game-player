import axios from 'axios';
import { getTokens, setTokens, clearTokens } from '../utils/storage';

export const API_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:4000/api`;

const axiosInstance = axios.create({ baseURL: API_URL, timeout: 15000 });

let errorHandler = null;
let logoutHandler = null;
/** Allows the app to register central error + forced-logout callbacks without import cycles. */
export function configureApi({ onError, onLogout } = {}) {
  errorHandler = onError || null;
  logoutHandler = onLogout || null;
}

axiosInstance.interceptors.request.use((config) => {
  const { accessToken } = getTokens();
  if (accessToken) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let refreshPromise = null;

/** Single-flight: concurrent 401s share one refresh request. */
export function refreshTokens() {
  if (!refreshPromise) {
    const { refreshToken } = getTokens();
    if (!refreshToken) return Promise.reject(new Error('No refresh token'));
    refreshPromise = axios
      .post(`${API_URL}/auth/refresh`, { refreshToken })
      .then((res) => {
        const data = res.data?.data || res.data;
        setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
        return data.accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export function normalizeError(error) {
  const data = error?.response?.data;
  return {
    status: error?.response?.status || 0,
    message: data?.message || (error?.request ? 'Network error. Check your connection.' : error?.message) || 'Something went wrong',
    code: data?.code || (error?.request && !error?.response ? 'NETWORK_ERROR' : 'UNKNOWN'),
    errors: data?.errors || [],
  };
}

axiosInstance.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config || {};
    const status = error.response?.status;
    const isAuthCall = /\/auth\/(login|register|refresh|otp|forgot|reset)/.test(original.url || '');
    if (status === 401 && !original._retry && !isAuthCall && getTokens().refreshToken) {
      original._retry = true;
      try {
        const token = await refreshTokens();
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${token}`;
        return axiosInstance(original);
      } catch (e) {
        clearTokens();
        if (logoutHandler) logoutHandler();
      }
    }
    const normalized = normalizeError(error);
    if (errorHandler && !original.silent) errorHandler(normalized);
    error.normalized = normalized;
    return Promise.reject(error);
  }
);

/** Unwrap the {success,data,meta} envelope. */
export const unwrap = (res) => res.data?.data ?? res.data;
export const unwrapFull = (res) => res.data;

export default axiosInstance;
