import { describe, it, expect, vi } from 'vitest';
vi.mock('react-toastify', () => ({ toast: { info: vi.fn(), error: vi.fn(), success: vi.fn(), warn: vi.fn() } }));
import axiosInstance, { configureApi } from '../api/axiosInstance';

describe('API maintenance reply', () => {
  it('a 503 MAINTENANCE reply calls onMaintenance, not onError, and still rejects', async () => {
    const onMaintenance = vi.fn(); const onError = vi.fn();
    configureApi({ onMaintenance, onError });
    axiosInstance.defaults.adapter = (config) => Promise.reject(Object.assign(new Error('503'), {
      config, response: { status: 503, data: { success: false, code: 'MAINTENANCE', message: 'Back soon', endsAt: '2999-01-01T00:00:00.000Z' } },
    }));
    await expect(axiosInstance.get('/wallet')).rejects.toMatchObject({ normalized: { code: 'MAINTENANCE', status: 503 } });
    expect(onMaintenance).toHaveBeenCalledWith({ message: 'Back soon', endsAt: '2999-01-01T00:00:00.000Z' });
    expect(onError).not.toHaveBeenCalled();
  });
});
