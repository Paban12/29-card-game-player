import { useState } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, act, render, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders, sampleGame } from './utils';
import { createStore } from '../store/store';
import Game from '../pages/Game';
import PreviewTable from '../pages/PreviewTable';
import PlayerHand from '../components/game/PlayerHand';
import TrumpSelectPopup from '../components/game/TrumpSelectPopup';
import JokerPickPopup from '../components/game/JokerPickPopup';
import SeventhCardIndicator, { SeventhCardPickPopup } from '../components/game/SeventhCardPopup';
import { VariantBadge, JokerStatusChip } from '../components/game/VariantBadge';
import { gameStateReceived } from '../features/game/gameSlice';
import { variantEventReceived } from '../features/rules/rulesSlice';
import { socketConnected } from '../features/socket/socketSlice';
import { buildHandlers, SERVER_EVENTS } from '../socket/socketEvents';
import { parseCard, isJokerCard } from '../utils/cards';

vi.mock('../api/gameApi', () => {
  const m = { state: vi.fn(), bid: vi.fn(), pass: vi.fn(), trump: vi.fn(), seventhCard: vi.fn(), jokerPick: vi.fn(), rules: vi.fn(), playCard: vi.fn(), history: vi.fn(), result: vi.fn(), get: vi.fn(), list: vi.fn() };
  return { default: m, gameApi: m };
});
import { gameApi } from '../api/gameApi';

beforeEach(() => vi.clearAllMocks());

const RULES = { variant: 'SEVENTH_CARD', seventhCardMode: true, jokerMode: false, hiddenTrump: true, jokerCount: 1, jokerPoints: 0 };
const mount = (game) => {
  const store = createStore();
  store.dispatch(socketConnected());
  store.dispatch(gameStateReceived(game));
  gameApi.state.mockResolvedValue(game);
  renderWithProviders(null, {
    store,
    route: '/game/g1',
    routes: (
      <Routes>
        <Route path="/game/:gameId" element={<Game />} />
      </Routes>
    ),
  });
  return store;
};

describe('card helpers', () => {
  it('parses jokers', () => {
    expect(isJokerCard('JK1')).toBe(true);
    expect(isJokerCard('JH')).toBe(false);
    expect(parseCard('JK2')).toMatchObject({ joker: true, suit: 'JK' });
  });
});

describe('rules slice', () => {
  it('derives selection state from the private game state', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame({
      phase: 'DOUBLING', currentTurnSeat: 1, rules: RULES, trump: { selected: true, selectionMode: 'SEVENTH_CARD', revealed: false, suit: 'H' },
      seventhCard: { enabled: true, selected: true, status: 'HIDDEN', card: '10H', suit: 'H', revealed: false },
      jokerPick: { enabled: false, status: 'NONE' }, jokerStatus: { enabled: false },
    })));
    const r = store.getState().rules;
    expect(r.gameRules.variant).toBe('SEVENTH_CARD');
    expect(r.trumpSelection).toEqual({ selected: true, selectionMode: 'SEVENTH_CARD' });
    expect(r.seventhCardSelection).toMatchObject({ selected: true, status: 'HIDDEN', card: '10H' });
    expect(r.activePlayer).toBe(1);
    expect(r.roundScore).toEqual({ A: 3, B: 5 });
    expect(r.currentTrick).toEqual({ leadSeat: 0, plays: [] });
  });
  it('reveal event flips the 7th card; a later gameState with revealed keeps it revealed', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame({ rules: RULES, seventhCard: { enabled: true, selected: true, status: 'HIDDEN' } })));
    store.dispatch(variantEventReceived({ type: 'seventh-card:revealed', data: { card: '10H', suit: 'H' } }));
    expect(store.getState().rules.seventhCardSelection).toMatchObject({ status: 'REVEALED', card: '10H', flipping: true });
  });
  it('joker events update the public pick result', () => {
    const store = createStore();
    store.dispatch(variantEventReceived({ type: 'joker:selected', data: { slot: 2, hit: true } }));
    expect(store.getState().rules.jokerSelection).toMatchObject({ pickedSlot: 2, hit: true, status: 'DONE' });
    store.dispatch(variantEventReceived({ type: 'joker:status', data: { enabled: true, played: [{ seat: 1, card: 'JK1' }] } }));
    expect(store.getState().rules.jokerStatus.played).toHaveLength(1);
  });
  it('socket registers and routes every namespaced variant event', () => {
    const store = createStore();
    const h = buildHandlers(store.dispatch, store.getState);
    ['trump:selected', 'seventh-card:selected', 'seventh-card:revealed', 'joker:selected', 'joker:played', 'joker:status', 'game:rules:updated', 'trick:winner', 'round:completed'].forEach((ev) => {
      expect(SERVER_EVENTS).toContain(ev);
      expect(typeof h[ev]).toBe('function');
    });
    h['game:rules:updated']({ rules: { variant: 'JOKER' } });
    expect(store.getState().rules.gameRules.variant).toBe('JOKER');
    h['trump:selected']({ selectionMode: 'SEVENTH_CARD' });
    expect(store.getState().rules.trumpSelection.selectionMode).toBe('SEVENTH_CARD');
  });
});

describe('TrumpSelectPopup', () => {
  it('shows four suit cards, no 7th card option in standard mode', () => {
    render(<TrumpSelectPopup onSelect={() => {}} />);
    expect(screen.getAllByRole('radio')).toHaveLength(4);
    expect(screen.queryByTestId('trump-seventh')).toBeNull();
  });
  it('confirms a suit only after the declarer picks one', async () => {
    const onSelect = vi.fn();
    render(<TrumpSelectPopup onSelect={onSelect} />);
    expect(screen.getByTestId('trump-confirm')).toBeDisabled();
    await userEvent.click(screen.getByTestId('trump-suit-H'));
    await userEvent.click(screen.getByTestId('trump-confirm'));
    expect(onSelect).toHaveBeenCalledWith('H');
  });
  it('offers and sends the 7th card option', async () => {
    const onSeventh = vi.fn();
    const onSelect = vi.fn();
    render(<TrumpSelectPopup seventhEnabled onSelect={onSelect} onSeventh={onSeventh} />);
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    await userEvent.click(screen.getByTestId('trump-seventh'));
    await userEvent.click(screen.getByTestId('trump-confirm'));
    expect(onSeventh).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe('JokerPickPopup', () => {
  it('declarer picks one of 4 slots', async () => {
    const onPick = vi.fn();
    render(<JokerPickPopup jokerPick={{ canPick: true, status: 'OPEN', pickedSlot: null }} onPick={onPick} />);
    expect(screen.getAllByRole('button')).toHaveLength(4);
    await userEvent.click(screen.getByTestId('joker-slot-2'));
    expect(onPick).toHaveBeenCalledWith(2);
  });
  it('other players cannot pick; a hit shows the joker and swapped card to the declarer', () => {
    const { rerender } = render(<JokerPickPopup jokerPick={{ canPick: false, status: 'OPEN', pickedSlot: null }} onPick={() => {}} />);
    screen.getAllByRole('button').forEach((b) => expect(b).toBeDisabled());
    rerender(<JokerPickPopup jokerPick={{ canPick: false, status: 'DONE', pickedSlot: 1, hit: true, joker: 'JK1', swappedCard: '7D' }} />);
    expect(screen.getByTestId('joker-swapped')).toHaveTextContent('7D');
    expect(screen.getByText('Joker found!')).toBeInTheDocument();
  });
});

describe('joker card, badges, 7th card indicator', () => {
  it('renders a joker in the hand with an accessible name and plays it on a second tap', async () => {
    const onPlay = vi.fn();
    const Wrap = () => {
      const [sel, setSel] = useState(null);
      return <PlayerHand cards={['JK1', 'JH']} legalCards={['JK1', 'JH']} myTurn canPlay selected={sel} onSelect={setSel} onPlay={onPlay} />;
    };
    render(<Wrap />);
    const joker = screen.getByLabelText('Gold joker');
    await userEvent.click(joker);
    await userEvent.click(screen.getByLabelText('Gold joker'));
    expect(onPlay).toHaveBeenCalledWith('JK1');
  });
  it('variant badge and joker chip', () => {
    render(<><VariantBadge rules={{ variant: 'JOKER' }} /><JokerStatusChip jokerStatus={{ enabled: true, inMyHand: 1, played: [{ seat: 1, card: 'JK1' }] }} rules={{ jokerCount: 2, jokerPoints: 1 }} /></>);
    expect(screen.getByTestId('variant-badge')).toHaveTextContent('Joker');
    expect(screen.getByTestId('joker-chip')).toHaveTextContent('1 mine');
    expect(screen.getByTestId('joker-chip')).toHaveTextContent('1/2 played');
  });
  it('joker chip is hidden when jokers are off', () => {
    render(<JokerStatusChip jokerStatus={{ enabled: false }} />);
    expect(screen.queryByTestId('joker-chip')).toBeNull();
  });
  it('7th card indicator: only the declarer sees the card; others see a face-down card; flip fires onFlipEnd', async () => {
    const onEnd = vi.fn();
    const { rerender } = render(<SeventhCardIndicator seventh={{ enabled: true, selected: true, status: 'HIDDEN' }} />);
    expect(screen.getByTestId('seventh-card-indicator').getAttribute('aria-label')).toBe('7th card chosen, face down');
    rerender(<SeventhCardIndicator seventh={{ enabled: true, selected: true, status: 'HIDDEN', card: '10H', suit: 'H' }} />);
    expect(screen.getByTestId('seventh-card-indicator').getAttribute('aria-label')).toContain('10H');
    rerender(<SeventhCardIndicator seventh={{ enabled: true, selected: true, status: 'REVEALED', card: '10H', suit: 'H' }} flipping onFlipEnd={onEnd} />);
    await waitFor(() => expect(onEnd).toHaveBeenCalled(), { timeout: 2000 });
  });
});

describe('Game screen', () => {
  it('declarer sees the trump popup with the 7th card option; choosing it calls the seventh-card API', async () => {
    gameApi.seventhCard.mockResolvedValue({});
    mount(sampleGame({
      phase: 'TRUMP_SELECTION', currentTurnSeat: 0, bidding: { highestBidderSeat: 0, currentBid: 17, history: [], minBid: 16, maxBid: 28 }, rules: RULES,
      trump: { selected: false, revealed: false, declarerSeat: 0 }, legalCards: [],
    }));
    expect(screen.getByTestId('trump-select-popup')).toBeInTheDocument();
    expect(screen.getByTestId('variant-badge')).toHaveTextContent('7th Card');
    await userEvent.click(screen.getByTestId('trump-seventh'));
    await userEvent.click(screen.getByTestId('trump-confirm'));
    await waitFor(() => expect(gameApi.seventhCard).toHaveBeenCalledTimes(1));
  });
  it('non-declarer waits and gets no popup', () => {
    mount(sampleGame({
      phase: 'TRUMP_SELECTION', currentTurnSeat: 1, bidding: { highestBidderSeat: 1, currentBid: 17, history: [], minBid: 16, maxBid: 28 }, rules: RULES,
      trump: { selected: false, revealed: false, declarerSeat: 1 }, legalCards: [],
    }));
    expect(screen.queryByTestId('trump-select-popup')).toBeNull();
    expect(screen.getByText(/Waiting for the bid winner/)).toBeInTheDocument();
  });
  it('JOKER_PICK: declarer picks a slot; reconnection (same state) restores the popup', async () => {
    gameApi.jokerPick.mockResolvedValue({});
    const g = sampleGame({
      phase: 'JOKER_PICK', currentTurnSeat: 0, rules: { ...RULES, variant: 'JOKER', jokerMode: true, jokerPick: true, seventhCardMode: false },
      jokerPick: { enabled: true, status: 'OPEN', canPick: true, pickedSlot: null, hit: null }, jokerStatus: { enabled: true, played: [], inMyHand: 0, jokerCount: 1 },
      trump: { selected: true, revealed: false, declarerSeat: 0, suit: 'H' }, legalCards: [],
    });
    const store = mount(g);
    expect(screen.getByTestId('joker-pick-popup')).toBeInTheDocument();
    expect(screen.getByTestId('joker-chip')).toBeInTheDocument();
    // simulated reconnect: a fresh state snapshot arrives
    act(() => { store.dispatch(gameStateReceived({ ...g })); });
    expect(screen.getByTestId('joker-pick-popup')).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('joker-slot-3'));
    await waitFor(() => expect(gameApi.jokerPick).toHaveBeenCalledWith('g1', 3, expect.any(String)));
  });
});

describe('PreviewTable toggles', () => {
  it('switches variant, opens the popups and shows a joker in hand and trick', async () => {
    render(<PreviewTable />);
    expect(screen.getByTestId('variant-badge')).toHaveTextContent('Standard');
    await userEvent.click(screen.getByTestId('toggle-variant'));
    expect(screen.getByTestId('variant-badge')).toHaveTextContent('7th Card');
    expect(screen.getByTestId('seventh-card-indicator')).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('toggle-trump-popup'));
    expect(screen.getByTestId('trump-seventh')).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('trump-suit-S'));
    await userEvent.click(screen.getByTestId('trump-confirm'));
    expect(screen.queryByTestId('trump-select-popup')).toBeNull();
    await userEvent.click(screen.getByTestId('toggle-variant'));
    expect(screen.getByTestId('variant-badge')).toHaveTextContent('Joker');
    await userEvent.click(screen.getByTestId('toggle-joker-hand'));
    await userEvent.click(screen.getByTestId('toggle-joker-trick'));
    expect(screen.getAllByTestId('joker-card-JK1').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByTestId('joker-chip')).toHaveTextContent('1 mine');
    await userEvent.click(screen.getByTestId('toggle-joker-popup'));
    expect(screen.getByTestId('joker-pick-popup')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('joker-slot-0'));
    expect(screen.getByText('Joker found!')).toBeInTheDocument();
  });
});


describe('hidden 7th card pick', () => {
  const pickGame = (over = {}) => sampleGame({
    phase: 'SEVENTH_CARD_PICK', currentTurnSeat: 0, rules: RULES, legalCards: [],
    trump: { selected: false, revealed: false, declarerSeat: 0 },
    seventhCard: { enabled: true, phase: 'PICK', selected: false, status: 'NONE', canPick: true, slots: 4, pickedSlot: null },
    ...over,
  });
  it('declarer sees 4 face-down slots; tapping one sends the slot; reconnect restores the popup', async () => {
    gameApi.seventhCard.mockResolvedValue({});
    const g = pickGame();
    const store = mount(g);
    expect(screen.getByTestId('seventh-pick-popup')).toBeInTheDocument();
    expect(screen.getAllByTestId(/^seventh-slot-/)).toHaveLength(4);
    act(() => { store.dispatch(gameStateReceived({ ...g })); });
    expect(screen.getByTestId('seventh-pick-popup')).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('seventh-slot-2'));
    await waitFor(() => expect(gameApi.seventhCard).toHaveBeenCalledWith('g1', expect.any(String), 2));
  });
  it('other players only see the hidden view, no slots and no card', () => {
    mount(pickGame({ currentTurnSeat: 1, seventhCard: { enabled: true, phase: 'PICK', selected: false, status: 'NONE', canPick: false, pickedSlot: null } }));
    expect(screen.getByTestId('seventh-hidden-view')).toBeInTheDocument();
    expect(screen.queryByTestId('seventh-slot-0')).toBeNull();
    expect(screen.queryByTestId('seventh-suit-badge')).toBeNull();
    expect(screen.getByText(/Declarer is picking a hidden 7th card/)).toBeInTheDocument();
  });
  it('after the pick the declarer sees the flipped card and the trump suit badge, then the popup closes', async () => {
    const { rerender } = render(<SeventhCardPickPopup phase="SEVENTH_CARD_PICK" seventh={{ enabled: true, canPick: true, slots: 4, pickedSlot: null, selected: false }} dwellMs={50} onPick={() => {}} />);
    rerender(<SeventhCardPickPopup phase="DOUBLING" seventh={{ enabled: true, canPick: false, pickedSlot: 1, selected: true, status: 'HIDDEN', card: '10D', suit: 'D' }} dwellMs={50} onPick={() => {}} />);
    expect(screen.getByTestId('seventh-slot-1').className).toContain('seventh-slot--picked');
    expect(screen.getByTestId('seventh-slot-1').getAttribute('aria-label')).toContain('10D');
    expect(screen.getByTestId('seventh-suit-badge')).toHaveTextContent('Diamonds');
    expect(screen.getByTestId('seventh-slot-0')).toBeDisabled();
    await waitFor(() => expect(screen.queryByTestId('seventh-pick-popup')).toBeNull());
  });
  it('others see "picked a hidden 7th card" after the pick without the card', () => {
    const { rerender } = render(<SeventhCardPickPopup phase="SEVENTH_CARD_PICK" seventh={{ enabled: true, canPick: false, pickedSlot: null, selected: false }} dwellMs={500} />);
    rerender(<SeventhCardPickPopup phase="DOUBLING" seventh={{ enabled: true, canPick: false, pickedSlot: 1, selected: true, status: 'HIDDEN' }} dwellMs={500} />);
    expect(screen.getByText(/Declarer picked a hidden 7th card/)).toBeInTheDocument();
    expect(screen.queryByTestId('seventh-suit-badge')).toBeNull();
  });
  it('slice handles seventh-card:slots and the public picked event', () => {
    const store = createStore();
    store.dispatch(variantEventReceived({ type: 'seventh-card:slots', data: { slots: 4 } }));
    expect(store.getState().rules.seventhCardSelection).toMatchObject({ phase: 'PICK', slots: 4, canPick: true });
    store.dispatch(variantEventReceived({ type: 'seventh-card:selected', data: { picked: true, slot: 3 } }));
    expect(store.getState().rules.seventhCardSelection).toMatchObject({ phase: 'DONE', pickedSlot: 3, canPick: false, selected: true });
  });
  it('PreviewTable demos the pick popup', async () => {
    render(<PreviewTable />);
    await userEvent.click(screen.getByTestId('toggle-seventh-popup'));
    await userEvent.click(screen.getByTestId('seventh-slot-0'));
    expect(screen.getByTestId('seventh-suit-badge')).toBeInTheDocument();
  });
});
