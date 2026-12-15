import { describe, it, expect, vi, beforeEach } from 'vitest';

const played = [];
vi.mock('../utils/sound', async (orig) => {
  const real = await orig();
  return { ...real, playSound: (n) => { played.push(n); return true; } };
});

const { soundForGameEvent } = await import('../store/soundMiddleware');
const { createStore } = await import('../store/store');
const { gameEventReceived } = await import('../features/game/gameSlice');
const { updateSettings } = await import('../features/settings/settingsSlice');
const real = await vi.importActual('../utils/sound');

describe('sound effects', () => {
  beforeEach(() => { played.length = 0; });
  const game = { mySeat: 0, myTeam: 'A' };

  it('maps game events to sounds', () => {
    expect(soundForGameEvent({ type: 'cardPlayed', data: {} }, game)).toBe('card');
    expect(soundForGameEvent({ type: 'trickCompleted', data: { winnerSeat: 2 } }, game)).toBe('trickWin');
    expect(soundForGameEvent({ type: 'trickCompleted', data: { winnerSeat: 1 } }, game)).toBe('trickLose');
    expect(soundForGameEvent({ type: 'bidUpdated', data: { action: 'pass' } }, game)).toBe('pass');
    expect(soundForGameEvent({ type: 'turnChanged', data: { seat: 0 } }, game)).toBe('myTurn');
    expect(soundForGameEvent({ type: 'turnChanged', data: { seat: 1 } }, game)).toBeNull();
    expect(soundForGameEvent({ type: 'roundCompleted', data: { declarerTeam: 'A', success: true } }, game)).toBe('win');
    expect(soundForGameEvent({ type: 'roundCompleted', data: { declarerTeam: 'B', success: true } }, game)).toBe('lose');
  });

  it('plays through the store and stays quiet when Sound effects is off', () => {
    const store = createStore();
    store.dispatch(gameEventReceived({ type: 'cardPlayed', data: { seat: 1, card: 'JH' } }));
    expect(played).toContain('card');
    played.length = 0;
    store.dispatch(updateSettings({ sound: false }));
    store.dispatch(gameEventReceived({ type: 'cardPlayed', data: { seat: 2, card: '9H' } }));
    expect(played).toEqual([]);
    store.dispatch(updateSettings({ sound: true }));
  });

  it('never throws without an audio device', () => {
    expect(() => real.playSound('coin')).not.toThrow();
    expect(real.SOUND_NAMES).toContain('card');
  });
});
