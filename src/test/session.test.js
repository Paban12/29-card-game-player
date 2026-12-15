import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import axiosInstance, { configureApi, markSessionActive, SESSION_EXPIRED_MESSAGE, normalizeError } from '../api/axiosInstance';
import { setTokens, getTokens } from '../utils/storage';

const reject401 = (config) => Promise.reject(Object.assign(new Error('401'), { config, response: { status: 401, data: { code: 'INVALID_TOKEN', message: 'Invalid or expired access token' }, config } }));

beforeEach(() => {
  vi.restoreAllMocks();
  markSessionActive();
  setTokens({ accessToken: 'old', refreshToken: 'r1' });
});

describe('session expiry on startup', () => {
  it('two parallel 401s trigger one refresh, retry once and succeed with no message', async () => {
    const onError = vi.fn();
    const onLogout = vi.fn();
    const onTokens = vi.fn();
    configureApi({ onError, onLogout, onTokens });
    const post = vi.spyOn(axios, 'post').mockResolvedValue({ data: { data: { accessToken: 'new', refreshToken: 'r2' } } });
    axiosInstance.defaults.adapter = (config) =>
      config.headers.Authorization === 'Bearer new'
        ? Promise.resolve({ data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config })
        : reject401(config);
    const [a, b] = await Promise.all([axiosInstance.get('/users/me'), axiosInstance.get('/wallet')]);
    expect(a.data.ok && b.data.ok).toBe(true);
    expect(post).toHaveBeenCalledTimes(1);
    expect(getTokens().accessToken).toBe('new');
    expect(onTokens).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
    expect(onLogout).not.toHaveBeenCalled();
  });

  it('when refresh fails, two parallel 401s clear the session once with one message and no raw server text', async () => {
    const onError = vi.fn();
    const onLogout = vi.fn();
    configureApi({ onError, onLogout });
    const post = vi.spyOn(axios, 'post').mockRejectedValue(Object.assign(new Error('401'), { response: { status: 401, data: { code: 'INVALID_REFRESH_TOKEN', message: 'Invalid refresh token' } } }));
    axiosInstance.defaults.adapter = (config) => reject401(config);
    const results = await Promise.allSettled([axiosInstance.get('/users/me'), axiosInstance.get('/wallet')]);
    expect(post).toHaveBeenCalledTimes(1);
    expect(onLogout).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
    expect(getTokens().accessToken).toBeUndefined();
    results.forEach((r) => expect(r.reason.normalized.message).toBe(SESSION_EXPIRED_MESSAGE));
  });

  it('never exposes token error text from the server', () => {
    const e = normalizeError({ response: { status: 401, data: { code: 'INVALID_TOKEN', message: 'invalid token' } } });
    expect(e.message).toBe(SESSION_EXPIRED_MESSAGE);
  });
});
