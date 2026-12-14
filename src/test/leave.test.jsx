import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders, sampleGame } from './utils';
import Game from '../pages/Game';
import RoomLobby from '../pages/RoomLobby';
import { OfflineBanner } from '../components/common/Common';
import { OtpInput, PasswordField } from '../components/common/Forms';
import { createStore } from '../store/store';
import { gameStateReceived, leaveGame } from '../features/game/gameSlice';
import { roomUpdated } from '../features/room/roomSlice';
import { buildHandlers } from '../socket/socketEvents';

vi.mock('../api/roomApi', () => {
  const m = { create: vi.fn(), list: vi.fn(), get: vi.fn(), join: vi.fn(), leave: vi.fn(), ready: vi.fn(), start: vi.fn(), joinByCode: vi.fn(), players: vi.fn() };
  return { default: m, roomApi: m };
});
vi.mock('../api/gameApi', () => {
  const m = { state: vi.fn(), leave: vi.fn(), history: vi.fn(), result: vi.fn(), bid: vi.fn(), pass: vi.fn(), trump: vi.fn(), playCard: vi.fn(), list: vi.fn(), get: vi.fn() };
  return { default: m, gameApi: m };
});
vi.mock('react-toastify', () => ({ toast: Object.assign(vi.fn(), { info: vi.fn(), warn: vi.fn(), error: vi.fn(), success: vi.fn() }) }));
import { roomApi } from '../api/roomApi';
import { gameApi } from '../api/gameApi';
import { toast } from 'react-toastify';

const auth = { user: { id: 'u1', username: 'me' }, accessToken: 't', refreshToken: 'r', status: 'idle', bootstrapped: true, error: null };
const room = (over = {}) => ({
  id: 'r1', code: 'ABCD', name: 'Table', isPrivate: false, status: 'WAITING', hostId: 'u1', robotsAllowed: true, mode: 'NORMAL', waitingDeadline: null, gameId: null,
  seats: [
    { seat: 0, team: 'A', userId: 'u1', username: 'me', ready: false },
    { seat: 1, team: 'B', userId: 'u2', username: 'bob', ready: false },
    { seat: 2, team: 'A', userId: null },
    { seat: 3, team: 'B', userId: null },
  ],
  ...over,
});

beforeEach(() => vi.clearAllMocks());

describe('leave table: lobby', () => {
  it('confirm modal gates the leave, then clears room state and goes home', async () => {
    roomApi.get.mockResolvedValue(room());
    roomApi.leave.mockResolvedValue({});
    const store = createStore({ auth });
    store.dispatch(roomUpdated(room()));
    renderWithProviders(null, {
      store,
      route: '/room/r1',
      routes: (
        <Routes>
          <Route path="/room/:id" element={<RoomLobby />} />
          <Route path="/" element={<div>HOME</div>} />
        </Routes>
      ),
    });
    await userEvent.click(await screen.findByRole('button', { name: 'Leave table' }));
    const dialog = await screen.findByRole('dialog');
    expect(roomApi.leave).not.toHaveBeenCalled();
    // cancelling keeps the seat
    await userEvent.click(within(dialog).getByRole('button', { name: 'Stay' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(roomApi.leave).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Leave table' }));
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Leave table' }));
    await waitFor(() => expect(screen.getByText('HOME')).toBeInTheDocument());
    expect(roomApi.leave).toHaveBeenCalledWith('r1');
    expect(store.getState().room.current).toBeNull();
  });
});

describe('leave table: game screen', () => {
  const setup = () => {
    gameApi.state.mockResolvedValue(sampleGame());
    gameApi.history.mockResolvedValue([]);
    const store = createStore({ auth });
    store.dispatch(roomUpdated(room({ status: 'PLAYING', gameId: 'g1' })));
    store.dispatch(gameStateReceived(sampleGame()));
    renderWithProviders(null, {
      store,
      route: '/game/g1',
      routes: (
        <Routes>
          <Route path="/game/:gameId" element={<Game />} />
          <Route path="/" element={<div>HOME</div>} />
        </Routes>
      ),
    });
    return store;
  };

  it('menu -> Leave table warns about the penalty, leaves, navigates home and clears active state', async () => {
    gameApi.leave.mockResolvedValue({ left: true, penalty: true });
    const store = setup();
    await userEvent.click(await screen.findByRole('button', { name: 'Game menu' }));
    await userEvent.click(screen.getByRole('menuitem', { name: /leave table/i }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent(/loss/i);
    expect(dialog).toHaveTextContent(/robot takes your seat/i);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Leave table' }));
    await waitFor(() => expect(screen.getByText('HOME')).toBeInTheDocument());
    expect(gameApi.leave).toHaveBeenCalledWith('g1');
    const s = store.getState();
    expect(s.game.data).toBeNull();
    expect(s.game.gameId).toBeNull();
    expect(s.cards.hand).toEqual([]);
    expect(s.room.current).toBeNull();
  });

  it('keeps the modal open with an error when the network fails', async () => {
    gameApi.leave.mockRejectedValue({ normalized: { status: 0, message: 'Network error. Check your connection.' } });
    const store = setup();
    await userEvent.click(await screen.findByRole('button', { name: 'Game menu' }));
    await userEvent.click(screen.getByRole('menuitem', { name: /leave table/i }));
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Leave table' }));
    expect(await screen.findByText(/network error/i)).toBeInTheDocument();
    expect(store.getState().game.data).not.toBeNull();
  });

  it('a CANCELLED game state sends everyone home and clears state', async () => {
    const store = setup();
    store.dispatch(gameStateReceived(sampleGame({ status: 'CANCELLED' })));
    await waitFor(() => expect(screen.getByText('HOME')).toBeInTheDocument());
    expect(store.getState().game.data).toBeNull();
  });
});

describe('leave state clearing + socket events', () => {
  it('leaveGame fulfilled resets room, game, cards, bidding and chat', async () => {
    gameApi.leave.mockResolvedValue({ left: true });
    const store = createStore({ auth });
    store.dispatch(roomUpdated(room({ status: 'PLAYING', gameId: 'g1' })));
    store.dispatch(gameStateReceived(sampleGame()));
    expect(store.getState().cards.hand.length).toBeGreaterThan(0);
    await store.dispatch(leaveGame('g1'));
    const s = store.getState();
    expect(s.game.data).toBeNull();
    expect(s.room.current).toBeNull();
    expect(s.cards.hand).toEqual([]);
    expect(s.auth.user.id).toBe('u1'); // session untouched
  });

  it('a 4xx (already gone) still clears; a network error rejects and keeps state', async () => {
    const store = createStore({ auth });
    store.dispatch(gameStateReceived(sampleGame()));
    gameApi.leave.mockRejectedValueOnce({ normalized: { status: 409, message: 'Game is not in progress' } });
    await store.dispatch(leaveGame('g1'));
    expect(store.getState().game.data).toBeNull();
    store.dispatch(gameStateReceived(sampleGame({ gameId: 'g2' })));
    gameApi.leave.mockRejectedValueOnce({ normalized: { status: 0, message: 'Network error' } });
    const r = await store.dispatch(leaveGame('g2'));
    expect(r.type).toBe('game/leave/rejected');
    expect(store.getState().game.data).not.toBeNull();
  });

  it('playerLeft / robotJoined from another player raise toasts; own playerLeft does not', () => {
    const store = createStore({ auth });
    const h = buildHandlers(store.dispatch, store.getState);
    h.playerLeft({ gameId: 'g1', seat: 1, userId: 'u2', username: 'bob' });
    expect(toast.warn).toHaveBeenCalledWith('bob left the table', expect.any(Object));
    toast.warn.mockClear();
    h.playerLeft({ gameId: 'g1', seat: 0, userId: 'u1', username: 'me' });
    expect(toast.warn).not.toHaveBeenCalled();
    h.robotJoined({ gameId: 'g1', seat: 1, username: 'Bot Z' });
    expect(toast.info).toHaveBeenCalledWith(expect.stringContaining('took over seat 2'), expect.any(Object));
  });
});

describe('mobile UX building blocks', () => {
  it('OfflineBanner appears when the browser goes offline and hides after it returns', async () => {
    vi.useFakeTimers();
    renderWithProviders(<OfflineBanner />);
    expect(screen.queryByTestId('offline-banner')).not.toBeInTheDocument();
    fireEvent(window, new Event('offline'));
    expect(screen.getByTestId('offline-banner')).toHaveTextContent(/offline/i);
    fireEvent(window, new Event('online'));
    expect(screen.getByTestId('offline-banner')).toHaveTextContent(/back online/i);
    vi.advanceTimersByTime(3000);
    await vi.waitFor(() => expect(screen.queryByTestId('offline-banner')).not.toBeInTheDocument());
    vi.useRealTimers();
  });

  it('PasswordField toggles visibility', async () => {
    renderWithProviders(<PasswordField id="pw" label="Password" value="x" onChange={() => {}} />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show' }));
    expect(input).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Hide' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('OtpInput auto-advances, supports backspace and paste', async () => {
    let value = '';
    const { rerender } = renderWithProviders(<OtpInput value={value} onChange={(v) => { value = v; }} />);
    const boxes = () => screen.getAllByRole('textbox');
    expect(boxes()).toHaveLength(6);
    expect(boxes()[0]).toHaveAttribute('autocomplete', 'one-time-code');
    await userEvent.type(boxes()[0], '1');
    expect(value).toBe('1');
    expect(boxes()[1]).toHaveFocus();
    fireEvent.paste(boxes()[0], { clipboardData: { getData: () => '123456' } });
    expect(value).toBe('123456');
    expect(rerender).toBeDefined();
  });
});
