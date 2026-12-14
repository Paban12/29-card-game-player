import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import DoublePanel from '../components/game/DoublePanel';
import RoundResult from '../components/game/RoundResult';
import TeamScoreboard from '../components/game/TeamScoreboard';
import GameResult from '../components/game/GameResult';
import GameTable from '../components/game/GameTable';
import { POSITIONS, relativeSeat } from '../utils/cards';
import { normalizeResult } from '../utils/normalize';
import { createStore } from '../store/store';
import { gameEventReceived, gameStateReceived, gameCompleted } from '../features/game/gameSlice';
import { sampleGame } from './utils';

describe('DoublePanel', () => {
  it('opponents see Double / No double and can act', () => {
    const onDouble = vi.fn();
    const onDecline = vi.fn();
    render(<DoublePanel doubling={{ state: 'OPEN', canDouble: true, canDecline: true }} myTeam="A" declarerTeam="B" onDouble={onDouble} onDecline={onDecline} />);
    fireEvent.click(screen.getByText('Double (x2)'));
    fireEvent.click(screen.getByText('No double'));
    expect(onDouble).toHaveBeenCalled();
    expect(onDecline).toHaveBeenCalled();
  });
  it('declarer team sees Redouble / Decline after a double', () => {
    const onRedouble = vi.fn();
    render(<DoublePanel doubling={{ state: 'DOUBLED', canRedouble: true, canDecline: true }} myTeam="B" declarerTeam="B" onRedouble={onRedouble} />);
    fireEvent.click(screen.getByText('Redouble (x4)'));
    expect(onRedouble).toHaveBeenCalled();
    expect(screen.getByText('Decline')).toBeInTheDocument();
  });
  it('others see a waiting message', () => {
    render(<DoublePanel doubling={{ state: 'OPEN', canDouble: false }} myTeam="B" declarerTeam="B" />);
    expect(screen.getByRole('status')).toHaveTextContent(/waiting/i);
    expect(screen.queryByText('Double (x2)')).toBeNull();
  });
});

describe('round / multiplier display', () => {
  it('shows Round N of 6, multiplier badge and cumulative (negative) match score', () => {
    render(<TeamScoreboard scores={{ A: { points: 3, tricks: 1 }, B: { points: 5, tricks: 2 } }} matchScore={{ A: -2, B: 2 }} myTeam="A" round={3} totalRounds={6} multiplier={4} />);
    expect(screen.getByTestId('round-badge')).toHaveTextContent('Round 3 of 6');
    expect(screen.getByTestId('multiplier-badge')).toHaveTextContent('x4');
    expect(screen.getByTestId('match-A')).toHaveTextContent('-2');
    expect(screen.getByTestId('match-B')).toHaveTextContent('2');
  });
});

describe('RoundResult', () => {
  const result = { round: 2, declarerTeam: 'B', bid: 18, teamPoints: { A: 12, B: 17 }, success: false, multiplier: 2, gamePointsDelta: { A: 0, B: -2 }, matchScore: { A: 3, B: -1 } };
  it('shows outcome, delta and running total, then auto-continues', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(<RoundResult result={result} seconds={2} onDone={onDone} />);
    expect(screen.getByTestId('round-outcome')).toHaveTextContent('Failed');
    expect(screen.getByTestId('round-multiplier')).toHaveTextContent('x2');
    expect(screen.getByTestId('delta-A')).toHaveTextContent(/^0$/);
    expect(screen.getByTestId('delta-B')).toHaveTextContent('-2');
    expect(screen.getByTestId('total-B')).toHaveTextContent('-1');
    expect(onDone).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2500);
    vi.useRealTimers();
  });
});

describe('roundCompleted / doubleUpdated reducers', () => {
  it('stores the round result, cumulative score and multiplier', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame({ phase: 'DOUBLING', round: 1, totalRounds: 6, multiplier: 1 })));
    store.dispatch(gameEventReceived({ type: 'doubleUpdated', data: { state: 'DOUBLED', multiplier: 2 } }));
    expect(store.getState().game.data.multiplier).toBe(2);
    expect(store.getState().score.multiplier).toBe(2);
    expect(store.getState().doubling.state).toBe('DOUBLED');
    store.dispatch(gameEventReceived({
      type: 'roundCompleted',
      data: { round: 1, declarerTeam: 'B', bid: 17, teamPoints: { A: 14, B: 15 }, success: false, multiplier: 2, gamePointsDelta: { A: 0, B: -2 }, matchScore: { A: 0, B: -2 } },
    }));
    const s = store.getState();
    expect(s.game.roundResult).toMatchObject({ round: 1, success: false, multiplier: 2 });
    expect(s.score.matchScore).toMatchObject({ A: 0, B: -2 });
    expect(s.score.roundResults).toHaveLength(1);
    store.dispatch(gameEventReceived({ type: 'roundStarted', data: { round: 2, totalRounds: 6, dealerSeat: 1 } }));
    expect(store.getState().score.round).toBe(2);
    expect(store.getState().score.multiplier).toBe(1);
    expect(store.getState().game.data.dealerSeat).toBe(1);
  });
});

describe('result screen', () => {
  const rounds = [
    { round: 1, declarerTeam: 'A', bid: 16, teamPoints: { A: 17, B: 12 }, success: true, multiplier: 1, gamePointsDelta: { A: 1, B: 0 }, matchScore: { A: 1, B: 0 } },
    { round: 2, declarerTeam: 'B', bid: 18, teamPoints: { A: 20, B: 9 }, success: false, multiplier: 2, gamePointsDelta: { A: 0, B: -2 }, matchScore: { A: 1, B: -2 } },
  ];
  it('normalizes rounds array / roundsPlayed count', () => {
    const r = normalizeResult({ winnerTeam: 'A', scoreA: 3, scoreB: -3, rounds, roundsPlayed: 2 });
    expect(r.rounds).toHaveLength(2);
    expect(r.roundsPlayed).toBe(2);
    expect(r.matchScore).toEqual({ A: 3, B: -3 });
  });
  it('renders per-round table, cumulative scores and winner', () => {
    const result = normalizeResult({ winnerTeam: 'A', matchScore: { A: 3, B: -3 }, rounds, roundsPlayed: 2 });
    render(<GameResult result={result} myTeam="A" />);
    expect(screen.getByTestId('result-banner')).toHaveTextContent('You Won!');
    expect(screen.getByTestId('final-B')).toHaveTextContent('-3');
    expect(screen.getByTestId('round-row-2')).toHaveTextContent('Failed');
  });
  it('shows a draw and a tie-break extra round label', () => {
    const seven = Array.from({ length: 7 }, (_, i) => ({ round: i + 1, declarerTeam: 'A', bid: 16, teamPoints: { A: 15, B: 14 }, success: false, multiplier: 1, gamePointsDelta: { A: 0, B: 0 }, matchScore: { A: 0, B: 0 } }));
    render(<GameResult result={normalizeResult({ winnerTeam: null, draw: true, matchScore: { A: 0, B: 0 }, rounds: seven, roundsPlayed: 7 })} myTeam="A" />);
    expect(screen.getByTestId('result-banner')).toHaveTextContent('Draw');
    expect(screen.getByTestId('tiebreak-label')).toBeInTheDocument();
    expect(screen.getByTestId('round-row-7')).toHaveTextContent('tie-break');
  });
  it('gameCompleted reducer keeps the rounds array', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame()));
    store.dispatch(gameCompleted({ winnerTeam: 'A', draw: false, matchScore: { A: 3, B: -3 }, rounds, result: rounds[1] }));
    expect(store.getState().game.result.rounds).toHaveLength(2);
    expect(store.getState().game.data.phase).toBe('GAME_COMPLETED');
  });
});

describe('anticlockwise seat mapping', () => {
  it('me bottom, next seat right, partner top, previous seat left', () => {
    const pos = (seat, me) => POSITIONS[relativeSeat(seat, me)];
    expect(pos(0, 0)).toBe('bottom');
    expect(pos(1, 0)).toBe('right');
    expect(pos(2, 0)).toBe('top');
    expect(pos(3, 0)).toBe('left');
    expect(pos(2, 1)).toBe('right');
    expect(pos(0, 1)).toBe('left');
  });
  it('GameTable places seats accordingly and labels team and dealer', () => {
    const game = sampleGame({ dealerSeat: 1 });
    render(<GameTable game={game} />);
    expect(screen.getByTestId('seat-1')).toHaveClass('seat--right');
    expect(screen.getByTestId('seat-3')).toHaveClass('seat--left');
    expect(screen.getByTestId('seat-2')).toHaveClass('seat--top');
    expect(screen.getByTestId('team-1')).toHaveTextContent('P2 - B');
    expect(screen.getByTestId('dealer-1')).toBeInTheDocument();
  });
});
