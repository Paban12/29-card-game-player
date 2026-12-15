import axios from 'axios';
import { getTokens, setTokens, clearTokens } from '../utils/storage';

export const API_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:4000/api`;

const axiosInstance = axios.create({ baseURL: API_URL, timeout: 15000 });

let errorHandler = null;
let logoutHandler = null;
let tokensHandler = null;
let maintenanceHandler = null;
/** Allows the app to register central error, forced-logout, token-refreshed and maintenance callbacks without import cycles. */
export function configureApi({ onError, onLogout, onTokens, onMaintenance } = {}) {
  errorHandler = onError || null;
  logoutHandler = onLogout || null;
  tokensHandler = onTokens || null;
  maintenanceHandler = onMaintenance || null;
}

export const SESSION_EXPIRED_MESSAGE = 'Your session expired. Please log in again.';

let sessionExpired = false;
/** Call after a successful login so a later expiry can be announced again. */
export function markSessionActive() {
  sessionExpired = false;
}
/** Ends the session once: clears tokens and runs the logout handler a single time, however many requests failed. */
export function expireSession() {
  if (sessionExpired) return;
  sessionExpired = true;
  clearTokens();
  if (logoutHandler) logoutHandler();
}
/** True when a refresh failure means the refresh token itself is no longer valid (not a network blip). */
export function isSessionGone(e) {
  const s = e?.response?.status;
  return !e?.response ? e?.message === 'No refresh token' : s === 400 || s === 401 || s === 403;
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
        if (tokensHandler) tokensHandler({ accessToken: data.accessToken, refreshToken: data.refreshToken });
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
  const tokenCode = /^(INVALID_TOKEN|INVALID_REFRESH_TOKEN|TOKEN_EXPIRED)$/.test(data?.code || '');
  return {
    status: error?.response?.status || 0,
    message: tokenCode ? SESSION_EXPIRED_MESSAGE : data?.message || (error?.request ? 'Network error. Check your connection.' : error?.message) || 'Something went wrong',
    code: data?.code || (error?.request && !error?.response ? 'NETWORK_ERROR' : 'UNKNOWN'),
    errors: data?.errors || [],
  };
}

axiosInstance.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config || {};
    const status = error.response?.status;
    if (status === 503 && error.response?.data?.code === 'MAINTENANCE') {
      const d = error.response.data;
      if (maintenanceHandler) maintenanceHandler({ message: d.message, endsAt: d.endsAt });
      error.normalized = { status: 503, message: d.message || 'Under maintenance', code: 'MAINTENANCE', errors: [] };
      return Promise.reject(error); // no error toast: the maintenance screen explains it
    }
    const isAuthCall = /\/auth\/(login|register|refresh|otp|forgot|reset)/.test(original.url || '');
    if (status === 401 && !original._retry && !isAuthCall && getTokens().refreshToken) {
      original._retry = true;
      try {
        const token = await refreshTokens();
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${token}`;
        return axiosInstance(original);
      } catch (e) {
        if (isSessionGone(e)) {
          expireSession();
          error.normalized = { status: 401, message: SESSION_EXPIRED_MESSAGE, code: 'SESSION_EXPIRED', errors: [] };
          error.sessionExpired = true;
          return Promise.reject(error);
        }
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
