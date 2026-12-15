import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../api/axiosInstance', async (orig) => {
  const mod = await orig();
  return { ...mod, default: { ...mod.default, get: vi.fn() } };
});
vi.mock('react-toastify', () => ({ toast: { info: vi.fn(), error: vi.fn(), success: vi.fn(), warn: vi.fn() } }));

import axiosInstance, { configureApi } from '../api/axiosInstance';
import { createStore } from '../store/store';
import { maintenanceStarted, maintenanceEnded } from '../features/maintenance/maintenanceSlice';
import MaintenanceGate, { splitTime, POLL_MS } from '../components/common/MaintenanceScreen';
import { buildHandlers } from '../socket/socketEvents';
import { renderWithProviders } from './utils';

beforeEach(() => { vi.clearAllMocks(); });
afterEach(() => { vi.useRealTimers(); });

describe('maintenance (player app)', () => {
  it('renders nothing while the server is up', () => {
    renderWithProviders(<MaintenanceGate />);
    expect(screen.queryByTestId('maintenance-screen')).toBeNull();
  });

  it('shows the full-screen page with the message and a countdown, then leaves when the server says it is over', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const store = createStore();
    store.dispatch(maintenanceStarted({ message: 'Back at 9 pm', endsAt: new Date(Date.now() + 3725000).toISOString() }));
    axiosInstance.get.mockResolvedValue({ data: { data: { active: true } } });
    renderWithProviders(<MaintenanceGate />, { store });
    expect(screen.getByTestId('maintenance-screen')).toBeInTheDocument();
    expect(screen.getByTestId('maintenance-message')).toHaveTextContent('Back at 9 pm');
    expect(screen.getByTestId('maintenance-countdown')).toHaveTextContent(/01\s*hours/);
    await act(async () => { vi.advanceTimersByTime(POLL_MS + 50); });
    expect(axiosInstance.get).toHaveBeenCalledWith('/maintenance/status', { silent: true });
    expect(screen.getByTestId('maintenance-screen')).toBeInTheDocument();
    axiosInstance.get.mockResolvedValue({ data: { data: { active: false } } });
    await act(async () => { vi.advanceTimersByTime(POLL_MS + 50); });
    await waitFor(() => expect(screen.queryByTestId('maintenance-screen')).toBeNull());
    expect(store.getState().maintenance.active).toBe(false);
  });

  it('"Check again" polls at once and keeps the page when the server is unreachable', async () => {
    const store = createStore();
    store.dispatch(maintenanceStarted({ message: '', endsAt: null }));
    axiosInstance.get.mockRejectedValue(new Error('Network'));
    renderWithProviders(<MaintenanceGate />, { store });
    expect(screen.getByTestId('maintenance-message')).toHaveTextContent(/making the game better/);
    expect(screen.queryByTestId('maintenance-countdown')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /Check again/ }));
    await waitFor(() => expect(axiosInstance.get).toHaveBeenCalled());
    expect(await screen.findByText(/Cannot reach the server/)).toBeInTheDocument();
    expect(screen.getByTestId('maintenance-screen')).toBeInTheDocument();
  });

  it('shows only a banner inside a running match, and lets testers reach sign-in', async () => {
    const store = createStore();
    store.dispatch(maintenanceStarted({ message: 'x', endsAt: null }));
    const { unmount } = renderWithProviders(<MaintenanceGate />, { store, route: '/game/g1' });
    expect(screen.getByTestId('maintenance-banner')).toBeInTheDocument();
    expect(screen.queryByTestId('maintenance-screen')).toBeNull();
    unmount();
    renderWithProviders(<MaintenanceGate />, { store, route: '/login' });
    await userEvent.click(screen.getByRole('link', { name: 'Tester sign-in' }));
    expect(screen.queryByTestId('maintenance-screen')).toBeNull();
    act(() => { store.dispatch(maintenanceStarted({ message: 'again', endsAt: null })); });
    expect(await screen.findByTestId('maintenance-screen')).toBeInTheDocument();
  });

  it('socket events and API 503 replies switch it on and off', () => {
    const store = createStore();
    const h = buildHandlers(store.dispatch, store.getState);
    h['maintenance:started']({ message: 'Soon', endsAt: '2999-01-01T00:00:00.000Z' });
    expect(store.getState().maintenance).toMatchObject({ active: true, message: 'Soon' });
    h['maintenance:ended']();
    expect(store.getState().maintenance.active).toBe(false);
    h.authenticationFailed({ code: 'MAINTENANCE', message: 'Refused', endsAt: null });
    expect(store.getState().maintenance).toMatchObject({ active: true, message: 'Refused' });
    store.dispatch(maintenanceEnded());
    const seen = [];
    configureApi({ onMaintenance: (m) => seen.push(m) });
    expect(seen).toEqual([]);
  });

  it('splits seconds into days/hours/minutes/seconds', () => {
    expect(splitTime(90061)).toEqual({ d: 1, h: 1, m: 1, s: 1 });
    expect(splitTime(null)).toEqual({ d: 0, h: 0, m: 0, s: 0 });
  });
});
