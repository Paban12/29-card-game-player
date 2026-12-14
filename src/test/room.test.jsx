import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from './utils';
import Home from '../pages/Home';
import RoomLobby from '../pages/RoomLobby';
import { createStore } from '../store/store';
import { createRoom, joinRoomByCode, roomUpdated } from '../features/room/roomSlice';

vi.mock('../api/roomApi', () => {
  const m = { create: vi.fn(), list: vi.fn(), get: vi.fn(), join: vi.fn(), leave: vi.fn(), ready: vi.fn(), start: vi.fn(), joinByCode: vi.fn(), players: vi.fn() };
  return { default: m, roomApi: m };
});
vi.mock('../api/userApi', () => {
  const m = { stats: vi.fn().mockResolvedValue({ matches: 10, won: 6, lost: 4, winRate: 60 }), onlineCount: vi.fn().mockResolvedValue({ data: { count: 12 } }) };
  return { default: m, userApi: m };
});
import { roomApi } from '../api/roomApi';

const room = (over = {}) => ({
  id: 'r1',
  code: 'ABCD',
  name: 'Table',
  isPrivate: true,
  status: 'WAITING',
  hostId: 'u1',
  robotsAllowed: true,
  mode: 'NORMAL',
  waitingDeadline: new Date(Date.now() + 30000).toISOString(),
  gameId: null,
  seats: [
    { seat: 0, team: 'A', userId: 'u1', username: 'me', ready: false },
    { seat: 1, team: 'B', userId: null },
    { seat: 2, team: 'A', userId: null },
    { seat: 3, team: 'B', userId: null },
  ],
  ...over,
});

beforeEach(() => vi.clearAllMocks());

describe('room flows', () => {
  it('createRoom thunk stores the room', async () => {
    roomApi.create.mockResolvedValue(room());
    const store = createStore();
    await store.dispatch(createRoom({ name: 'Table', isPrivate: true, robotsAllowed: true, mode: 'NORMAL' }));
    expect(store.getState().room.current.code).toBe('ABCD');
  });

  it('join by code from Home navigates to the lobby', async () => {
    roomApi.joinByCode.mockResolvedValue(room());
    roomApi.get.mockResolvedValue(room());
    const store = createStore({ auth: { user: { id: 'u1', username: 'me' }, accessToken: 't', refreshToken: 'r', status: 'idle', bootstrapped: true, error: null } });
    renderWithProviders(null, {
      store,
      routes: (
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/room/:id" element={<div>LOBBY r1</div>} />
        </Routes>
      ),
    });
    await userEvent.type(screen.getByLabelText(/room code/i), 'abcd');
    await userEvent.click(screen.getByRole('button', { name: 'Join' }));
    await waitFor(() => expect(screen.getByText('LOBBY r1')).toBeInTheDocument());
    expect(roomApi.joinByCode).toHaveBeenCalledWith('ABCD');
    expect(store.getState().room.current.id).toBe('r1');
  });

  it('create private room from Home', async () => {
    roomApi.create.mockResolvedValue(room());
    renderWithProviders(null, {
      routes: (
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/room/:id" element={<div>LOBBY</div>} />
        </Routes>
      ),
    });
    await userEvent.click(screen.getByText(/create private room/i));
    await userEvent.click(screen.getByRole('button', { name: /create room/i }));
    await waitFor(() => expect(screen.getByText('LOBBY')).toBeInTheDocument());
    expect(roomApi.create).toHaveBeenCalledWith(expect.objectContaining({ isPrivate: true, mode: 'NORMAL' }));
  });

  it('joinRoomByCode rejection stores the error', async () => {
    roomApi.joinByCode.mockRejectedValue({ normalized: { message: 'Room is full' } });
    const store = createStore();
    await store.dispatch(joinRoomByCode('ZZZZ'));
    expect(store.getState().room.error).toBe('Room is full');
  });

  it('lobby shows 4 seats, team layout, robot countdown and ready toggle', async () => {
    roomApi.get.mockResolvedValue(room());
    roomApi.ready.mockResolvedValue(room({ seats: room().seats.map((s) => (s.seat === 0 ? { ...s, ready: true } : s)) }));
    const store = createStore({ auth: { user: { id: 'u1', username: 'me' }, accessToken: 't', refreshToken: 'r', status: 'idle', bootstrapped: true, error: null } });
    store.dispatch(roomUpdated(room()));
    renderWithProviders(null, {
      store,
      route: '/room/r1',
      routes: (
        <Routes>
          <Route path="/room/:id" element={<RoomLobby />} />
        </Routes>
      ),
    });
    expect(await screen.findAllByText(/Team [AB]/)).toHaveLength(4);
    expect(screen.getByTestId('robot-countdown')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Ready' }));
    await waitFor(() => expect(roomApi.ready).toHaveBeenCalledWith('r1', true));
    expect(await screen.findByRole('button', { name: 'Unready' })).toBeInTheDocument();
  });
});
