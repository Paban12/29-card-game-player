import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

vi.mock('react-toastify', () => ({ toast: { info: vi.fn(), error: vi.fn(), success: vi.fn(), warn: vi.fn() } }));

import { toast } from 'react-toastify';
import { createStore } from '../store/store';
import { buildHandlers, SERVER_EVENTS } from '../socket/socketEvents';
import { gameStateReceived } from '../features/game/gameSlice';
import PairBadge from '../components/game/PairBadge';
import RoundPoints from '../components/game/RoundPoints';
import TrickResult from '../components/game/TrickResult';
import RoundResult from '../components/game/RoundResult';
import PreviewTable from '../pages/PreviewTable';
import { renderWithProviders, sampleGame } from './utils';

const pairEvent = { gameId: 'g1', hasTrumpPair: true, pairOwnerTeam: 'B', trumpSuit: null, originalBid: 20, pairAdjustment: -4, adjustedBid: 16, declaredBySeat: 1 };

beforeEach(() => vi.clearAllMocks());

describe('trump pair: state and socket', () => {
  it('handles pair:declared: updates game + score contract, clears canDeclarePair and toasts', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame({ canDeclarePair: true, contract: { amount: 20, originalBid: 20, adjustedBid: 20, pairAdjustment: 0, teamId: 'B' } })));
    expect(SERVER_EVENTS).toContain('pair:declared');
    const h = buildHandlers(store.dispatch, store.getState);
    h['pair:declared'](pairEvent);
    const g = store.getState().game.data;
    expect(g.canDeclarePair).toBe(false);
    expect(g.pair).toMatchObject({ hasTrumpPair: true, pairOwnerTeam: 'B', originalBid: 20, adjustedBid: 16 });
    expect(g.contract).toMatchObject({ amount: 20, originalBid: 20, adjustedBid: 16, pairAdjustment: -4 });
    expect(store.getState().score.contract).toMatchObject({ adjustedBid: 16 });
    expect(toast.info).toHaveBeenCalledWith(expect.stringContaining('20 -> 16'), expect.any(Object));
  });

  it('reconnect state restores pair info and the declare flag', () => {
    const store = createStore();
    const h = buildHandlers(store.dispatch, store.getState);
    h.reconnectState(sampleGame({ pair: { ...pairEvent, trumpSuit: 'H' }, canDeclarePair: false, contract: { amount: 20, originalBid: 20, adjustedBid: 16, pairAdjustment: -4, teamId: 'B' } }));
    expect(store.getState().game.data.pair.adjustedBid).toBe(16);
    expect(store.getState().score.contract.adjustedBid).toBe(16);
  });
});

describe('trump pair: UI', () => {
  it('badge shows owner, suit, original -> adjusted bid and chip', () => {
    render(<PairBadge myTeam="B" pair={{ ...pairEvent, trumpSuit: 'H' }} />);
    expect(screen.getByTestId('pair-owner')).toHaveTextContent('Your team');
    expect(screen.getByTestId('pair-suit')).toBeTruthy();
    expect(screen.getByTestId('pair-bid')).toHaveTextContent('Bid 20 -> 16');
    expect(screen.getByTestId('pair-chip')).toHaveTextContent('-4');
  });
  it('badge shows +4 for the other team and nothing without a pair', () => {
    const { rerender } = render(<PairBadge myTeam="A" pair={{ ...pairEvent, pairOwnerTeam: 'B', pairAdjustment: 4, adjustedBid: 24 }} />);
    expect(screen.getByTestId('pair-owner')).toHaveTextContent('Other team');
    expect(screen.getByTestId('pair-chip')).toHaveTextContent('+4');
    rerender(<PairBadge pair={{ hasTrumpPair: false }} />);
    expect(screen.queryByTestId('pair-badge')).toBeNull();
  });
  it('round points bar targets the adjusted bid', () => {
    render(<RoundPoints scores={{ A: { points: 10, tricks: 2 }, B: { points: 0, tricks: 0 } }} contract={{ amount: 20, adjustedBid: 16, teamId: 'A' }} myTeam="A" round={1} />);
    expect(screen.getByTestId('round-points')).toHaveTextContent('needs 6 more for 16');
  });
  it('trick result footer targets the adjusted bid', () => {
    const result = { winnerSeat: 0, points: 1, pauseMs: 100, plays: [{ seat: 0, card: '7H' }] };
    render(<TrickResult result={result} players={[{ seat: 0, username: 'me' }]} scores={{ A: { points: 10 }, B: { points: 0 } }} contract={{ amount: 20, adjustedBid: 16, teamId: 'A' }} />);
    return screen.findByTestId('trick-result').then((el) => expect(el).toHaveTextContent('needs 6 more points to win the bid of 16'));
  });
  it('round result shows original bid, adjustment and adjusted bid', () => {
    const result = { round: 1, declarerTeam: 'A', bid: 20, teamPoints: { A: 17, B: 12 }, success: true, multiplier: 1, gamePointsDelta: { A: 1, B: 0 }, matchScore: { A: 1, B: 0 }, hasTrumpPair: true, pairOwnerTeam: 'A', originalBid: 20, pairAdjustment: -4, adjustedBid: 16 };
    render(<RoundResult result={result} onDone={() => {}} />);
    expect(screen.getByTestId('round-original-bid')).toHaveTextContent('20');
    expect(screen.getByTestId('round-adjustment')).toHaveTextContent('-4');
    expect(screen.getByTestId('round-adjusted-bid')).toHaveTextContent('16');
  });
  it('/preview/table button shows the pair badge', () => {
    renderWithProviders(<PreviewTable />);
    expect(screen.queryByTestId('pair-badge')).toBeNull();
    fireEvent.click(screen.getByTestId('toggle-pair'));
    expect(screen.getByTestId('pair-bid')).toHaveTextContent('Bid 20 -> 16');
  });
});
