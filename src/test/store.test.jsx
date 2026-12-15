import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';

vi.mock('react-toastify', () => ({ toast: { info: vi.fn(), error: vi.fn(), success: vi.fn(), warn: vi.fn() } }));
vi.mock('../api/storeApi', () => {
  const api = { list: vi.fn(), buy: vi.fn(), equip: vi.fn() };
  return { default: api, storeApi: api };
});
vi.mock('../api/rewardsApi', () => {
  const api = {
    wallet: vi.fn(), transactions: vi.fn(), daily: vi.fn(), claimDaily: vi.fn(), level: vi.fn(),
    achievements: vi.fn(), claimAchievement: vi.fn(), themes: vi.fn(), buyTheme: vi.fn(), selectTheme: vi.fn(),
  };
  return { default: api, rewardsApi: api };
});

import storeApi from '../api/storeApi';
import rewardsApi from '../api/rewardsApi';
import { createStore } from '../store/store';
import { renderWithProviders } from './utils';
import Store from '../pages/Store';
import PlayingCard from '../components/game/PlayingCard';
import PlayerSeat from '../components/game/PlayerSeat';
import { AnimatedBackground } from '../components/fx/Fx';
import { applyCosmeticVars, backVars } from '../utils/cosmetics';
import { updateSettings } from '../features/settings/settingsSlice';
import { balanceSet } from '../features/wallet/walletSlice';

const item = (over) => ({ key: 'x', type: 'CARD_BACK', name: 'X', description: 'desc', price: 150, minLevel: 1, rarity: 'COMMON', active: true, config: {}, owned: false, equipped: false, locked: false, affordable: true, canBuy: true, ...over });
const catalog = (over = {}) => ({
  balance: 500, level: 2,
  selected: { CARD_BACK: 'royal-red', CARD_FACE: 'classic', SUIT_COLORS: 'classic-2', TABLE_THEME: 'classic-green' },
  items: [
    item({ key: 'royal-red', name: 'Royal Red', price: 0, owned: true, equipped: true, canBuy: false }),
    item({ key: 'ocean-blue', name: 'Ocean Blue', price: 150 }),
    item({ key: 'dragon', name: 'Dragon', price: 1500, rarity: 'LEGENDARY', affordable: false, canBuy: false }),
    item({ key: 'gold-foil', name: 'Gold Foil', price: 800, minLevel: 4, locked: true, rarity: 'EPIC', canBuy: false }),
    item({ key: 'neon', type: 'CARD_FACE', name: 'Neon', price: 500, rarity: 'RARE' }),
  ],
  ...over,
});

beforeEach(() => {
  vi.clearAllMocks();
  document.documentElement.removeAttribute('style');
  document.documentElement.removeAttribute('data-card-face');
  rewardsApi.wallet.mockResolvedValue({ balance: 500, totalEarned: 500, totalSpent: 0 });
  rewardsApi.daily.mockResolvedValue({ canClaim: true, streakDay: 1, todayReward: 50, week: [], nextClaimAt: null });
  rewardsApi.level.mockResolvedValue({ level: 2, xp: 120, xpFloor: 100, xpNext: 300, xpIntoLevel: 20, xpForNext: 200, progress: 0.1 });
});

describe('Store page', () => {
  it('previews, confirms and buys an item, then shows the success reveal', async () => {
    const owned = catalog();
    owned.items = owned.items.map((i) => (i.key === 'ocean-blue' ? { ...i, owned: true, canBuy: false } : i));
    owned.balance = 350;
    storeApi.list.mockResolvedValueOnce(catalog()).mockResolvedValue(owned);
    storeApi.buy.mockResolvedValue({ purchased: true, alreadyOwned: false, key: 'ocean-blue', type: 'CARD_BACK', balance: 350 });
    const store = createStore();
    renderWithProviders(<Store />, { store });
    fireEvent.click(await screen.findByTestId('item-ocean-blue'));
    expect(screen.getByTestId('store-preview')).toHaveAttribute('data-back', 'ocean-blue');
    fireEvent.click(screen.getByRole('button', { name: /buy for 150 coins/i }));
    const dlg = await screen.findByRole('dialog');
    expect(dlg).toHaveTextContent('Buy Ocean Blue?');
    const modal = screen.getByTestId('purchase-modal');
    expect(modal).toHaveTextContent('Ocean Blue');
    expect(screen.getByTestId('pm-price')).toHaveTextContent('150');
    expect(screen.getByTestId('pm-balance')).toHaveTextContent('500');
    expect(screen.getByTestId('pm-after')).toHaveTextContent('350');
    expect(document.body).toHaveClass('modal-open');
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(storeApi.buy).toHaveBeenCalledWith('ocean-blue'));
    expect(await screen.findByTestId('purchase-success')).toBeInTheDocument();
    expect(store.getState().wallet.balance).toBe(350);
  });

  it('shows an insufficient coins state with a daily reward shortcut', async () => {
    storeApi.list.mockResolvedValue(catalog());
    const store = createStore();
    renderWithProviders(<Store />, { store });
    fireEvent.click(await screen.findByTestId('item-dragon'));
    store.dispatch(balanceSet(100));
    fireEvent.click(await screen.findByRole('button', { name: /buy for 1,500 coins/i }));
    const box = await screen.findByTestId('insufficient');
    expect(box).toHaveTextContent(/not enough coins/i);
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /daily reward/i }));
    expect(store.getState().rewards.modalOpen ?? true).toBeTruthy();
    expect(storeApi.buy).not.toHaveBeenCalled();
  });

  it('locked items cannot be bought', async () => {
    storeApi.list.mockResolvedValue(catalog());
    renderWithProviders(<Store />);
    fireEvent.click(await screen.findByTestId('item-gold-foil'));
    expect(screen.getByRole('button', { name: /unlocks at level 4/i })).toBeDisabled();
  });

  it('equips an owned item and switches tabs', async () => {
    const c = catalog();
    c.items = c.items.map((i) => (i.key === 'neon' ? { ...i, owned: true, canBuy: false } : i));
    storeApi.list.mockResolvedValue(c);
    storeApi.equip.mockResolvedValue({ equipped: 'neon', type: 'CARD_FACE' });
    renderWithProviders(<Store />);
    fireEvent.click(await screen.findByRole('tab', { name: /card faces/i }));
    fireEvent.click(await screen.findByTestId('item-neon'));
    expect(screen.getByTestId('store-preview')).toHaveAttribute('data-face', 'neon');
    fireEvent.click(screen.getByRole('button', { name: 'Equip' }));
    await waitFor(() => expect(storeApi.equip).toHaveBeenCalledWith('neon'));
  });
});

describe('cosmetics on cards', () => {
  it('a card back key sets the back image variable, and the face/suit props mark the card', () => {
    const { container } = render(<PlayingCard faceDown back="ocean-blue" />);
    const back = container.querySelector('[data-testid="card-back"]');
    expect(back.style.getPropertyValue('--cos-back-image')).toBe(backVars('ocean-blue')['--cos-back-image']);
    const face = render(<PlayingCard card="AH" face="neon" suits="four-colour" />).container.querySelector('[data-card="AH"]');
    expect(face).toHaveAttribute('data-face', 'neon');
    expect(face).toHaveAttribute('data-suit', 'H');
    expect(face.style.getPropertyValue('--suit-d')).toBe('#2563eb');
  });

  it('applyCosmeticVars writes equipped cosmetics to the root; the default back keeps the table theme back', () => {
    applyCosmeticVars({ CARD_BACK: 'dragon', CARD_FACE: 'large-index', SUIT_COLORS: 'four-colour' });
    const root = document.documentElement;
    expect(root.style.getPropertyValue('--cos-back-image')).toContain('gradient');
    expect(root.getAttribute('data-card-face')).toBe('large');
    expect(root.style.getPropertyValue('--suit-c')).toBe('#16a34a');
    applyCosmeticVars({ CARD_BACK: 'royal-red', CARD_FACE: 'classic', SUIT_COLORS: 'classic-2' });
    expect(root.style.getPropertyValue('--cos-back-image')).toBe('');
  });

  it("a seat shows the player's own card back", () => {
    const { container } = render(<PlayerSeat player={{ seat: 1, username: 'bob', cardCount: 3, cardBack: 'mandala' }} position="right" />);
    const backs = container.querySelectorAll('[data-testid="card-back"]');
    expect(backs).toHaveLength(3);
    expect(backs[0]).toHaveAttribute('data-back', 'mandala');
  });
});

describe('animated background', () => {
  const mm = (matches) => vi.fn().mockImplementation((q) => ({ matches, media: q, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  const original = window.matchMedia;
  afterEach(() => { window.matchMedia = original; });
  const view = (store) => render(<Provider store={store}><AnimatedBackground /></Provider>);

  it('is animated by default and loses the animation class when Settings > Animations is off', () => {
    window.matchMedia = mm(false);
    const store = createStore();
    store.dispatch(updateSettings({ animations: true }));
    const { getByTestId, rerender } = view(store);
    expect(getByTestId('bg-scene')).toHaveClass('bg-scene--animated');
    store.dispatch(updateSettings({ animations: false }));
    rerender(<Provider store={store}><AnimatedBackground /></Provider>);
    expect(getByTestId('bg-scene')).not.toHaveClass('bg-scene--animated');
  });

  it('respects prefers-reduced-motion', () => {
    window.matchMedia = mm(true);
    const store = createStore();
    store.dispatch(updateSettings({ animations: true }));
    const { getByTestId } = view(store);
    expect(getByTestId('bg-scene')).not.toHaveClass('bg-scene--animated');
  });
});
