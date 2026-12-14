import { describe, it, expect, vi, beforeEach } from 'vitest';

const handlers = {};
const emitted = [];
const fakeSocket = {
  connected: true,
  auth: { token: 'tok' },
  io: { on: vi.fn() },
  on: vi.fn((ev, fn) => {
    handlers[ev] = fn;
  }),
  emit: vi.fn((ev, payload, ack) => {
    emitted.push({ ev, payload });
    if (typeof ack === 'function') ack({ success: true, data: {} });
  }),
  removeAllListeners: vi.fn(),
  disconnect: vi.fn(),
};
vi.mock('socket.io-client', () => ({ io: vi.fn(() => fakeSocket) }));
vi.mock('react-toastify', () => ({ toast: { info: vi.fn(), error: vi.fn(), success: vi.fn(), warn: vi.fn() } }));

import { toast } from 'react-toastify';
import { io } from 'socket.io-client';
import { createStore } from '../store/store';
import { startSocket, buildHandlers, SERVER_EVENTS } from '../socket/socketEvents';
import { gameStateReceived } from '../features/game/gameSlice';
import { roomUpdated } from '../features/room/roomSlice';
import { sampleGame } from './utils';

beforeEach(() => {
  emitted.length = 0;
  Object.keys(handlers).forEach((k) => delete handlers[k]);
  vi.clearAllMocks();
});

describe('socket client', () => {
  it('connects with the token, authenticates and marks the store connected', () => {
    const store = createStore();
    startSocket('tok', store.dispatch, store.getState);
    expect(io).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ auth: { token: 'tok' }, reconnection: true }));
    expect(store.getState().socket.status).toBe('connecting');
    handlers.connect();
    expect(store.getState().socket.status).toBe('connected');
    expect(emitted.find((e) => e.ev === 'authenticate').payload).toEqual({ token: 'tok' });
    handlers.authenticated({ userId: 'u1' });
    expect(store.getState().socket.authenticated).toBe(true);
    handlers.disconnect();
    expect(store.getState().socket.status).toBe('disconnected');
  });

  it('registers a handler for every server event', () => {
    const store = createStore();
    startSocket('tok', store.dispatch, store.getState);
    SERVER_EVENTS.filter((e) => e !== 'authenticated').forEach((ev) => expect(handlers[ev], ev).toBeTypeOf('function'));
  });

  it('on reconnect requests state with an actionId for the active game', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame()));
    startSocket('tok', store.dispatch, store.getState);
    handlers.connect();
    const req = emitted.find((e) => e.ev === 'requestState');
    expect(req.payload.gameId).toBe('g1');
    expect(req.payload.actionId).toMatch(/[0-9a-f-]{36}/);
  });

  it('robotJoined shows a toast and records the notice', () => {
    const store = createStore();
    store.dispatch(roomUpdated({ id: 'r1', seats: [] }));
    const h = buildHandlers(store.dispatch, store.getState);
    h.robotJoined({ seat: 2, username: 'Bot Zed' });
    expect(toast.info).toHaveBeenCalledWith(expect.stringMatching(/robot/i), expect.anything());
    expect(store.getState().room.robotNotice.name).toBe('Bot Zed');
  });

  it('gameState and cardsDistributed update the store', () => {
    const store = createStore();
    const h = buildHandlers(store.dispatch, store.getState);
    h.gameState(sampleGame());
    expect(store.getState().game.data.phase).toBe('GAME_PLAYING');
    h.cardsDistributed({ cards: ['7C', 'JS'] });
    expect(store.getState().cards.hand).toEqual(['JS', '7C']);
    h.turnChanged({ seat: 3 });
    expect(store.getState().game.data.currentTurnSeat).toBe(3);
    h.playerDisconnected({ seat: 1, username: 'bob' });
    expect(store.getState().game.data.players[1].connected).toBe(false);
  });
});
