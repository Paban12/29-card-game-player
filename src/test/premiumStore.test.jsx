import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, fireEvent, render } from '@testing-library/react';

vi.mock('react-toastify', () => ({ toast: { info: vi.fn(), error: vi.fn(), success: vi.fn(), warn: vi.fn() } }));
vi.mock('../api/storeApi', () => {
  const api = { list: vi.fn(), buy: vi.fn(), equip: vi.fn() };
  return { default: api, storeApi: api };
});
vi.mock('../api/rewardsApi', () => {
  const api = { wallet: vi.fn(), transactions: vi.fn(), daily: vi.fn(), claimDaily: vi.fn(), level: vi.fn(), achievements: vi.fn(), claimAchievement: vi.fn(), themes: vi.fn(), buyTheme: vi.fn(), selectTheme: vi.fn() };
  return { default: api, rewardsApi: api };
});

import storeApi from '../api/storeApi';
import rewardsApi from '../api/rewardsApi';
import { createStore } from '../store/store';
import { renderWithProviders } from './utils';
import Store from '../pages/Store';
import PlayingCard from '../components/game/PlayingCard';
import TrumpSelectPopup from '../components/game/TrumpSelectPopup';
import { BACK_DESIGNS, backImage, FACE_STYLES, backRarity } from '../utils/cosmetics';

const item = (over) => ({ key: 'x', type: 'CARD_BACK', name: 'X', description: 'd', price: 1200, minLevel: 6, rarity: 'EPIC', active: true, config: {}, owned: false, equipped: false, locked: false, affordable: true, canBuy: true, ...over });

beforeEach(() => {
  vi.clearAllMocks();
  rewardsApi.wallet.mockResolvedValue({ balance: 5000, totalEarned: 5000, totalSpent: 0 });
  rewardsApi.daily.mockResolvedValue({ canClaim: false, streakDay: 1, todayReward: 50, week: [], nextClaimAt: null });
  rewardsApi.level.mockResolvedValue({ level: 25, xp: 100, xpFloor: 0, xpNext: 300, xpIntoLevel: 20, xpForNext: 200, progress: 0.1 });
});

describe('premium cosmetics', () => {
  it('draws every new back as SVG art (no image files) and flags its rarity', () => {
    const keys = ['royal-dragon', 'neon-samurai', 'ice-diamond', 'golden-crown', 'cosmic-galaxy', 'phoenix-fire'];
    keys.forEach((k) => {
      expect(backImage(BACK_DESIGNS[k])).toMatch(/^url\("data:image\/svg\+xml,/);
      expect(backImage(BACK_DESIGNS[k])).not.toMatch(/undefined|\.png/);
    });
    expect(keys.filter((k) => backRarity(k) === 'epic')).toHaveLength(3);
    expect(keys.filter((k) => backRarity(k) === 'legendary')).toHaveLength(3);
    ['gold-leaf', 'jewel-corner', 'imperial-gold', 'royal-diamond'].forEach((k) => expect(FACE_STYLES[k]).toBeTruthy());
  });

  it("an opponent's premium back shows its rarity glow", () => {
    render(<PlayingCard faceDown back="golden-crown" />);
    expect(screen.getByTestId('card-back')).toHaveAttribute('data-rarity', 'legendary');
  });

  it('store has rarity tabs that filter the grid and the confirm modal shows the rarity', async () => {
    storeApi.list.mockResolvedValue({
      balance: 5000, level: 25,
      selected: { CARD_BACK: 'royal-red', CARD_FACE: 'classic', SUIT_COLORS: 'classic-2', TABLE_THEME: 'classic-green' },
      items: [item({ key: 'royal-dragon', name: 'Royal Dragon' }), item({ key: 'golden-crown', name: 'Golden Crown', rarity: 'LEGENDARY', price: 3000 }), item({ key: 'ocean-blue', name: 'Ocean Blue', rarity: 'COMMON', price: 150 })],
    });
    renderWithProviders(<Store />, { store: createStore() });
    expect(await screen.findByTestId('item-royal-dragon')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('rarity-legendary'));
    expect(screen.queryByTestId('item-royal-dragon')).toBeNull();
    fireEvent.click(screen.getByTestId('item-golden-crown'));
    fireEvent.click(screen.getByRole('button', { name: /buy for 3,000 coins/i }));
    expect(await screen.findByTestId('pm-rarity')).toHaveTextContent('LEGENDARY');
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    fireEvent.click(screen.getByTestId('rarity-all'));
    expect(screen.getByTestId('item-royal-dragon')).toBeInTheDocument();
  });
});

describe('trump popup layout', () => {
  it('keeps the four suits and the 7th-card option in one grid', () => {
    render(<TrumpSelectPopup seventhEnabled hand={['JH', '9S']} onSelect={() => {}} onSeventh={() => {}} />);
    const grid = document.querySelector('.suit-cards');
    expect(grid.querySelectorAll('[role="radio"]')).toHaveLength(5);
  });
});
