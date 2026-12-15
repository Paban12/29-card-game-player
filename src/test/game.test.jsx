import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders, sampleGame } from './utils';
import { createStore } from '../store/store';
import Game from '../pages/Game';
import Result from '../pages/Result';
import BiddingPanel from '../components/game/BiddingPanel';
import PlayerHand from '../components/game/PlayerHand';
import GameResult from '../components/game/GameResult';
import { gameStateReceived, gameEventReceived } from '../features/game/gameSlice';
import { socketConnected } from '../features/socket/socketSlice';

vi.mock('../api/gameApi', () => {
  const m = { state: vi.fn(), bid: vi.fn(), pass: vi.fn(), trump: vi.fn(), playCard: vi.fn(), history: vi.fn(), result: vi.fn(), get: vi.fn(), list: vi.fn() };
  return { default: m, gameApi: m };
});
import { gameApi } from '../api/gameApi';

beforeEach(() => vi.clearAllMocks());

const mountGame = (game, extra) => {
  const store = createStore();
  store.dispatch(socketConnected());
  store.dispatch(gameStateReceived(game));
  gameApi.state.mockResolvedValue(game);
  gameApi.playCard.mockResolvedValue({});
  gameApi.bid.mockResolvedValue({});
  gameApi.pass.mockResolvedValue({});
  renderWithProviders(null, {
    store,
    route: '/game/g1',
    routes: (
      <Routes>
        <Route path="/game/:gameId" element={<Game />} />
        <Route path="/result/:gameId" element={<div>RESULT</div>} />
      </Routes>
    ),
    ...extra,
  });
  return store;
};

describe('Game screen', () => {
  it('renders only my cards face-up and others as backs with counts', async () => {
    mountGame(sampleGame());
    expect(await screen.findByTestId('game-screen')).toBeInTheDocument();
    expect(screen.getByLabelText('J of Hearts')).toBeInTheDocument();
    expect(screen.getAllByTestId('card-back').length).toBeGreaterThanOrEqual(12); // 3 opponents x 4
    expect(screen.getByTestId('count-1')).toHaveTextContent('4 cards');
    expect(document.querySelectorAll('[data-card]')).toHaveLength(4);
  });

  it('updates live from socket events (trick, turn, score)', async () => {
    const store = mountGame(sampleGame({ currentTurnSeat: 1 }));
    await screen.findByTestId('game-screen');
    expect(screen.getByTestId('game-status')).toHaveTextContent("bob's turn");
    act(() => {
      store.dispatch(gameEventReceived({ type: 'cardPlayed', data: { seat: 1, card: 'KH' } }));
      store.dispatch(gameEventReceived({ type: 'turnChanged', data: { seat: 0 } }));
      store.dispatch(gameEventReceived({ type: 'scoreUpdated', data: { scores: { A: { points: 11, tricks: 4 }, B: { points: 5, tricks: 2 } } } }));
    });
    expect(screen.getByTestId('trick-area').querySelectorAll('[data-card="KH"]')).toHaveLength(1);
    expect(screen.getByTestId('game-status')).toHaveTextContent('Your turn');
    expect(screen.getByTestId('score-A')).toHaveTextContent('11');
  });

  it('shows the bidding panel in the BIDDING phase and sends a bid', async () => {
    mountGame(sampleGame({ phase: 'BIDDING', legalCards: [] }));
    expect(await screen.findByTestId('bidding-panel')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /^Bid 18/ }));
    await waitFor(() => expect(gameApi.bid).toHaveBeenCalledWith('g1', 18, expect.any(String)));
  });

  it('playing a card: first tap selects, second tap plays; illegal cards are disabled', async () => {
    mountGame(sampleGame());
    const illegal = await screen.findByLabelText('J of Hearts');
    expect(illegal).toBeDisabled();
    const legal = screen.getByLabelText('9 of Spades');
    expect(legal).not.toBeDisabled();
    await userEvent.click(legal);
    expect(legal).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(legal);
    await waitFor(() => expect(gameApi.playCard).toHaveBeenCalledWith('g1', '9S', expect.any(String)));
  });

  it('shows the reconnect overlay when the socket is down', async () => {
    const store = createStore();
    gameApi.state.mockResolvedValue(sampleGame());
    store.dispatch(gameStateReceived(sampleGame()));
    renderWithProviders(null, { store, route: '/game/g1', routes: (<Routes><Route path="/game/:gameId" element={<Game />} /></Routes>) });
    expect(await screen.findByTestId('reconnect-overlay')).toBeInTheDocument();
    act(() => {
      store.dispatch(socketConnected());
    });
    expect(screen.queryByTestId('reconnect-overlay')).not.toBeInTheDocument();
  });
});

describe('BiddingPanel', () => {
  const bidding = { currentBid: 20, minBid: 16, maxBid: 29, history: [{ seat: 1, action: 'bid', amount: 20 }, { seat: 2, action: 'pass' }] };
  const players = [{ seat: 1, username: 'bob' }, { seat: 2, username: 'amy' }];

  it('disables amounts at or below the current bid and calls onBid/onPass', async () => {
    const onBid = vi.fn();
    const onPass = vi.fn();
    render_(<BiddingPanel bidding={bidding} players={players} isMyTurn onBid={onBid} onPass={onPass} />);
    expect(screen.getByRole('button', { name: '20' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '21' })).not.toBeDisabled();
    expect(screen.getByRole('button', { name: /^Bid 21/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '24' }));
    await userEvent.click(screen.getByRole('button', { name: /^Bid 24/ }));
    expect(onBid).toHaveBeenCalledWith(24);
    await userEvent.click(screen.getByRole('button', { name: 'Pass' }));
    expect(onPass).toHaveBeenCalled();
    expect(screen.getByText('amy: pass')).toBeInTheDocument();
  });

  it('is inactive when it is not my turn', () => {
    render_(<BiddingPanel bidding={bidding} players={players} isMyTurn={false} onBid={() => {}} onPass={() => {}} />);
    expect(screen.getByRole('button', { name: 'Pass' })).toBeDisabled();
    expect(screen.getByRole('button', { name: /^Bid/ })).toBeDisabled();
  });
});

describe('PlayerHand card selection', () => {
  it('does nothing when not my turn', async () => {
    const onSelect = vi.fn();
    render_(<PlayerHand cards={['JH', '9S']} legalCards={[]} myTurn={false} canPlay selected={null} onSelect={onSelect} onPlay={() => {}} />);
    await userEvent.click(screen.getByLabelText('J of Hearts'));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('highlights legal cards', () => {
    render_(<PlayerHand cards={['JH', '9S']} legalCards={['9S']} myTurn canPlay selected={null} onSelect={() => {}} onPlay={() => {}} />);
    expect(screen.getByLabelText('9 of Spades').className).toMatch(/pcard--legal/);
    expect(screen.getByLabelText('J of Hearts').className).toMatch(/pcard--disabled/);
  });
});

describe('Result screen', () => {
  it('renders a win', () => {
    render_(<GameResult myTeam="A" result={{ winnerTeam: 'A', scores: { A: { points: 20, tricks: 5 }, B: { points: 8, tricks: 3 } }, contract: { teamId: 'A', amount: 18 }, contractMade: true }} />);
    expect(screen.getByText('You Win!')).toBeInTheDocument();
    expect(screen.getByText(/bid 18 - made/)).toBeInTheDocument();
  });

  it('page fetches and displays the result', async () => {
    gameApi.result.mockResolvedValue({ winnerTeam: 'B', myTeam: 'A', scores: { A: { points: 4, tricks: 1 }, B: { points: 24, tricks: 7 } } });
    renderWithProviders(null, { route: '/result/g1', routes: (<Routes><Route path="/result/:gameId" element={<Result />} /></Routes>) });
    expect(await screen.findByText('You Lost')).toBeInTheDocument();
    expect(gameApi.result).toHaveBeenCalledWith('g1');
  });
});

function render_(ui) {
  return renderWithProviders(ui);
}
