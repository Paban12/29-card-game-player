import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { gameStateReceived, gameEventReceived, gameCompleted } from '../features/game/gameSlice';
import RoundResult from '../components/game/RoundResult';
import GameResult from '../components/game/GameResult';
import EventBanner, { holdMessage } from '../components/game/EventHold';
import { createStore } from '../store/store';
import { sampleGame } from './utils';

afterEach(() => vi.useRealTimers());

const rb = { A: { red: 6, black: 1 }, B: { red: 0, black: 2 } };

describe('match end (first to +6)', () => {
  it('keeps the winTarget, red/black counts and no fixed round total in the store', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame({ phase: 'BIDDING', round: 8, totalRounds: null, winTarget: 6, redBlack: rb })));
    const s = store.getState();
    expect(s.score).toMatchObject({ round: 8, totalRounds: null, winTarget: 6, redBlack: rb });
  });

  it('server hold in a gameState becomes a client hold with an end time', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame({ phase: 'GAME_COMPLETED', holdKind: 'MATCH_RESULT', holdSeq: 3, holdRemainingMs: 4000 })));
    const h = store.getState().game.hold;
    expect(h).toMatchObject({ kind: 'MATCH_RESULT', seq: 3 });
    expect(h.until - Date.now()).toBeGreaterThan(3000);
  });

  it('a gameState after the panel was shown does not re-open the round result', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame({ phase: 'BIDDING', round: 1 })));
    store.dispatch(gameEventReceived({ type: 'roundCompleted', data: { round: 1, declarerTeam: 'A', bid: 16, teamPoints: { A: 17, B: 12 }, success: true, multiplier: 1, gamePointsDelta: { A: 1, B: 0 }, matchScore: { A: 1, B: 0 } } }));
    expect(store.getState().game.roundResult).toMatchObject({ round: 1 });
    store.dispatch({ type: 'game/clearRoundResult' });
    store.dispatch(gameStateReceived(sampleGame({ phase: 'ROUND_SCORING', round: 1, lastRoundResult: { round: 1, declarerTeam: 'A' } })));
    expect(store.getState().game.roundResult).toBeNull();
  });

  it('a reconnect during the final hold shows the last round result with the match score', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame({
      phase: 'GAME_COMPLETED', status: 'COMPLETED', matchStatus: 'COMPLETED', winnerTeam: 'A', round: 7, matchScore: { A: 6, B: -2 }, redBlack: rb,
      lastRoundResult: { round: 7, declarerTeam: 'A', bid: 17, teamPoints: { A: 18, B: 11 }, success: true, multiplier: 1, gamePointsDelta: { A: 1, B: 0 } },
      holdKind: 'MATCH_RESULT', holdRemainingMs: 3000,
    })));
    expect(store.getState().game.roundResult).toMatchObject({ round: 7, matchScore: { A: 6, B: -2 }, matchCompleted: true });
  });

  it('gameCompleted keeps the final result (winner, red/black) in the store', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame({ phase: 'BIDDING', round: 7 })));
    store.dispatch(gameCompleted({ winnerTeam: 'A', matchScore: { A: 6, B: -2 }, rounds: [{ round: 1 }], result: { winnerTeam: 'A', redBlack: rb, winTarget: 6 } }));
    const g = store.getState().game;
    expect(g.data).toMatchObject({ phase: 'GAME_COMPLETED', status: 'COMPLETED', winnerTeam: 'A' });
    expect(g.result.winnerTeam).toBe('A');
  });
});

describe('round result panel', () => {
  const result = { round: 7, declarerTeam: 'A', bid: 17, teamPoints: { A: 18, B: 11 }, success: true, multiplier: 2, gamePointsDelta: { A: 2, B: 0 }, matchScore: { A: 6, B: -2 }, redBlack: rb };

  it('shows the dynamic round number, red/black and the match winner for the whole hold, then closes', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(<RoundResult result={result} holdUntil={Date.now() + 5000} matchOver winnerTeam="A" myTeam="A" winTarget={6} onDone={onDone} />);
    expect(screen.getByText('Round 7')).toBeInTheDocument();
    expect(screen.getByTestId('redblack-A')).toHaveTextContent('6 / 1');
    expect(screen.getByTestId('match-over')).toHaveTextContent('Team A (your team) wins the match (first to +6)');
    act(() => { vi.advanceTimersByTime(4000); });
    expect(onDone).not.toHaveBeenCalled(); // nothing vanishes before the server pause ends
    act(() => { vi.advanceTimersByTime(1500); });
    expect(onDone).toHaveBeenCalled();
  });

  it('between rounds it states the goal instead of a round total', () => {
    render(<RoundResult result={result} holdUntil={Date.now() + 5000} winTarget={6} onDone={() => {}} />);
    expect(screen.getByTestId('match-goal')).toHaveTextContent('First to +6 wins');
    expect(screen.queryByText(/of 6/)).toBeNull();
  });
});

describe('final result screen', () => {
  it('shows dynamic rounds played, the win target and red/black counts', () => {
    const rounds = Array.from({ length: 9 }, (_, i) => ({ round: i + 1, declarerTeam: 'A', bid: 16, teamPoints: { A: 17, B: 12 }, success: true, multiplier: 1, gamePointsDelta: { A: 1, B: 0 }, matchScore: { A: i + 1, B: 0 } }));
    render(<GameResult myTeam="A" result={{ winnerTeam: 'A', matchScore: { A: 6, B: -2 }, redBlack: rb, winTarget: 6, rounds, roundsPlayed: 9 }} />);
    expect(screen.getByText('9 Rounds Played')).toBeInTheDocument();
    expect(screen.getByTestId('win-target')).toHaveTextContent('First to +6');
    expect(screen.getByTestId('redblack-A')).toHaveTextContent('Red 6');
    expect(screen.getByTestId('redblack-B')).toHaveTextContent('Black 2');
    expect(screen.getByTestId('result-banner')).toHaveTextContent('You Win!');
    expect(screen.queryByTestId('tiebreak-label')).toBeNull();
  });
});

describe('event announcements (server pause)', () => {
  const players = [{ seat: 0, username: 'Ann' }, { seat: 1, username: 'Bob' }];
  it('writes the matching message for bid won, double, redouble and pair', () => {
    expect(holdMessage({ kind: 'BID_WON', info: { seat: 1, amount: 20 } }, { players }).text).toBe('Bob won the bid at 20');
    expect(holdMessage({ kind: 'DOUBLE', info: { state: 'DOUBLED', multiplier: 2, by: 0 } }, { players }).title).toBe('Double x2');
    expect(holdMessage({ kind: 'DOUBLE', info: { state: 'REDOUBLED', multiplier: 4, by: 1 } }, { players }).title).toBe('Redouble x4');
    expect(holdMessage({ kind: 'PAIR', info: { pairOwnerTeam: 'A' } }, { myTeam: 'A', pair: { originalBid: 20, adjustedBid: 16 } }).text).toBe('Your team declared the trump pair: bid 20 -> 16');
    expect(holdMessage({ kind: 'ROUND_RESULT' }, {})).toBeNull();
  });

  it('shows the banner for the pause and renders nothing for other kinds', () => {
    const { rerender } = render(<EventBanner hold={{ kind: 'BID_WON', info: { seat: 0, amount: 18 }, until: Date.now() + 5000 }} players={players} />);
    expect(screen.getByTestId('event-hold-text')).toHaveTextContent('Ann won the bid at 18');
    rerender(<EventBanner hold={{ kind: 'TRUMP_REVEAL', until: Date.now() + 5000 }} players={players} />);
    expect(screen.queryByTestId('event-hold')).toBeNull();
  });
});
