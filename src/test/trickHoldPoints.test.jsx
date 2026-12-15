import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import TrickResult, { HOLD_MS } from '../components/game/TrickResult';
import RoundPoints from '../components/game/RoundPoints';
import { validate } from '../utils/validate';

const players = [0, 1, 2, 3].map((s) => ({ seat: s, username: `p${s}` }));
const result = { winnerSeat: 2, points: 4, pauseMs: 5000, plays: [{ seat: 0, card: '7H' }, { seat: 1, card: 'JH' }, { seat: 2, card: '9H' }, { seat: 3, card: 'AH' }] };

describe('trick hold then points message', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  it('keeps the 4 cards 3 s, then shows the message 2 s, then ends', () => {
    const onDone = vi.fn();
    const phases = [];
    render(<TrickResult result={result} players={players} onDone={onDone} onPhase={(p) => phases.push(p)} />);
    expect(HOLD_MS).toBe(3000);
    act(() => { vi.advanceTimersByTime(2990); });
    expect(screen.queryByTestId('trick-result')).toBeNull();
    act(() => { vi.advanceTimersByTime(20); });
    expect(screen.getByTestId('trick-result')).toHaveTextContent('+4 pts');
    act(() => { vi.advanceTimersByTime(2000); });
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(phases.slice(0, 2)).toEqual(['hold', 'show']);
  });
});

describe('round points bar', () => {
  it('shows each team points and what the bidder still needs', () => {
    render(<RoundPoints scores={{ A: { points: 12, tricks: 3 }, B: { points: 5, tricks: 1 } }} contract={{ amount: 18, teamId: 'A' }} myTeam="A" round={2} />);
    expect(screen.getByTestId('round-pts-A')).toHaveTextContent('12');
    expect(screen.getByTestId('round-pts-B')).toHaveTextContent('5');
    expect(screen.getByText('Round 2 points')).toBeTruthy();
    expect(screen.getByTestId('round-points')).toHaveTextContent('needs 6 more for 18');
  });
});

describe('form rules', () => {
  it('match the server rules', () => {
    const er = validate({ username: 'username', email: 'email', password: 'newPassword', mobile: 'mobileOptional' }, { username: 'a b', email: 'x@', password: 'abcdefgh', mobile: '12' });
    expect(Object.keys(er).sort()).toEqual(['email', 'mobile', 'password', 'username']);
    expect(validate({ username: 'username', password: 'newPassword', mobile: 'mobileOptional' }, { username: 'ok_name', password: 'abcd1234', mobile: '' })).toEqual({});
  });
});
