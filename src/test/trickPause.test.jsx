import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import TrickResult from '../components/game/TrickResult';
import PlayerHand from '../components/game/PlayerHand';
import { createStore } from '../store/store';
import { gameStateReceived, gameEventReceived } from '../features/game/gameSlice';
import { sampleGame } from './utils';

const players = [
  { seat: 0, username: 'me', team: 'A' },
  { seat: 1, username: 'bob', team: 'B' },
  { seat: 2, username: 'Bot A', team: 'A', isRobot: true },
  { seat: 3, username: 'dan', team: 'B' },
];
const result = { winnerSeat: 1, points: 7, pauseMs: 2000, plays: [{ seat: 0, card: '7H' }, { seat: 1, card: 'JH' }, { seat: 2, card: '8H' }, { seat: 3, card: '9H' }] };

describe('TrickResult overlay timing', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('shows name, points, team colour and the 4 cards, sweeps near the end and ends exactly at the pause', () => {
    const onDone = vi.fn();
    render(<TrickResult result={result} players={players} mySeat={0} onDone={onDone} />);
    // pause 2000: the 4 cards stay on the table 500 ms (keeps 1500 ms for the message)
    expect(screen.queryByTestId('trick-result')).toBeNull();
    act(() => { vi.advanceTimersByTime(500); });
    const el = screen.getByTestId('trick-result');
    expect(el).toHaveTextContent('bob wins the trick');
    expect(el).toHaveTextContent('+7 pts');
    expect(el).toHaveAttribute('data-team', 'B');
    expect(el).toHaveClass('trick-result--theirs');
    expect(el.querySelectorAll('.trick-result__card')).toHaveLength(4);
    expect(el).toHaveAttribute('data-phase', 'show');
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByTestId('trick-result')).toHaveAttribute('data-phase', 'show');
    expect(onDone).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(100); }); // 1600 > 2000 - 450
    expect(screen.getByTestId('trick-result')).toHaveAttribute('data-phase', 'sweep');
    expect(screen.getByTestId('trick-result')).toHaveClass('trick-result--sweep-right');
    expect(onDone).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(400); });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('with reduced motion there is no sweep phase but it still lasts the whole pause', () => {
    const orig = window.matchMedia;
    window.matchMedia = (q) => ({ matches: /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    try {
      const onDone = vi.fn();
      render(<TrickResult result={result} players={players} mySeat={0} onDone={onDone} />);
      act(() => { vi.advanceTimersByTime(1999); });
      expect(screen.getByTestId('trick-result')).toHaveAttribute('data-phase', 'show');
      expect(onDone).not.toHaveBeenCalled();
      act(() => { vi.advanceTimersByTime(2); });
      expect(onDone).toHaveBeenCalledTimes(1);
    } finally { window.matchMedia = orig; }
  });

  it('renders nothing without a result', () => {
    render(<TrickResult result={null} players={players} />);
    expect(screen.queryByTestId('trick-result')).toBeNull();
  });
});

describe('hand during the trick pause', () => {
  const hand = ['JH', '9S', 'AD', '7C'];
  it('is fully disabled and ignores taps while paused, and re-enabled afterwards', () => {
    const onSelect = vi.fn();
    const { rerender } = render(<PlayerHand cards={hand} legalCards={['9S']} myTurn canPlay paused onSelect={onSelect} onPlay={vi.fn()} />);
    expect(screen.getByTestId('player-hand')).toHaveAttribute('data-paused', 'true');
    screen.getAllByRole('button').forEach((b) => expect(b).toBeDisabled());
    screen.getAllByRole('button')[0].click();
    expect(onSelect).not.toHaveBeenCalled();
    rerender(<PlayerHand cards={hand} legalCards={['9S']} myTurn canPlay onSelect={onSelect} onPlay={vi.fn()} />);
    expect(screen.getByTestId('player-hand')).toHaveAttribute('data-paused', 'false');
    expect(screen.getAllByRole('button').filter((b) => !b.disabled).length).toBeGreaterThan(0);
  });
});

describe('game slice trick pause', () => {
  it('stores the server pause from trickCompleted', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame()));
    store.dispatch(gameEventReceived({ type: 'trickCompleted', data: { winnerSeat: 1, points: 5, plays: [], trickPauseMs: 2000 } }));
    expect(store.getState().game.trickResult.pauseMs).toBe(2000);
  });
  it('restores the remaining pause after a reconnect', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame({ trickPauseRemainingMs: 1200, lastTrick: { winnerSeat: 3, plays: [{ seat: 0, card: '7H' }] } })));
    expect(store.getState().game.trickResult).toMatchObject({ winnerSeat: 3, pauseMs: 1200 });
  });
});
