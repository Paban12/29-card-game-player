import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, fireEvent, act } from '@testing-library/react';

vi.mock('react-toastify', () => ({ toast: { info: vi.fn(), error: vi.fn(), success: vi.fn(), warn: vi.fn() } }));
vi.mock('../api/rewardsApi', () => {
  const api = {
    wallet: vi.fn(), transactions: vi.fn(), daily: vi.fn(), claimDaily: vi.fn(), level: vi.fn(),
    achievements: vi.fn(), claimAchievement: vi.fn(), themes: vi.fn(), buyTheme: vi.fn(), selectTheme: vi.fn(),
  };
  return { default: api, rewardsApi: api };
});

import rewardsApi from '../api/rewardsApi';
import { createStore } from '../store/store';
import { renderWithProviders } from './utils';
import DailyRewardModal from '../components/rewards/DailyRewardModal';
import CoinChip from '../components/rewards/CoinChip';
import Achievements from '../pages/Achievements';
import ThemePicker from '../components/rewards/ThemePicker';
import PreviewTable from '../pages/PreviewTable';
import PlayerAvatar from '../components/game/PlayerAvatar';
import { fetchDaily } from '../features/rewards/rewardsSlice';
import { fetchWallet, walletUpdated, balanceSet } from '../features/wallet/walletSlice';
import { fetchThemes, selectActiveTheme } from '../features/themes/themesSlice';
import { buildHandlers } from '../socket/socketEvents';
import { applyThemeVars, findTheme, levelFromXp, xpForLevel } from '../utils/themes';

const week = (todayIdx, claimedToday = false) => [50, 75, 100, 125, 150, 200, 300].map((reward, i) => ({
  day: i + 1, reward, state: i < todayIdx ? 'claimed' : i === todayIdx ? (claimedToday ? 'claimed' : 'today') : 'upcoming',
}));
const dailyStatus = (over = {}) => ({ canClaim: true, streakDay: 3, todayReward: 100, week: week(2), nextClaimAt: null, ...over });

beforeEach(() => {
  vi.clearAllMocks();
  document.documentElement.removeAttribute('style');
  document.documentElement.removeAttribute('data-table-theme');
  rewardsApi.level.mockResolvedValue({ level: 2, xp: 120, xpFloor: 100, xpNext: 300, xpIntoLevel: 20, xpForNext: 200, progress: 0.1 });
});

describe('DailyRewardModal', () => {
  it('opens when claimable, highlights today, claims once and shows the burst', async () => {
    rewardsApi.daily.mockResolvedValue(dailyStatus());
    rewardsApi.claimDaily.mockResolvedValue({
      claimed: true, alreadyClaimed: false, reward: 100, streakDay: 3, balance: 700,
      status: dailyStatus({ canClaim: false, week: week(2, true), nextClaimAt: '2030-01-02T00:00:00Z' }),
    });
    const store = createStore();
    renderWithProviders(<DailyRewardModal />, { store });
    expect(screen.queryByRole('dialog')).toBeNull();
    await act(async () => { await store.dispatch(fetchDaily()); });
    const dialog = await screen.findByRole('dialog', { name: /daily reward/i });
    expect(dialog).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(7);
    expect(screen.getByTestId('daily-day-3')).toHaveAttribute('data-state', 'today');
    expect(screen.getByTestId('daily-day-3')).toHaveAttribute('aria-current', 'step');
    const btn = screen.getByRole('button', { name: /claim 100 coins/i });
    fireEvent.click(btn);
    await waitFor(() => expect(screen.getByTestId('coin-burst')).toBeInTheDocument());
    expect(rewardsApi.claimDaily).toHaveBeenCalledTimes(1);
    expect(store.getState().wallet.balance).toBe(700);
    expect(screen.getByRole('button', { name: /claimed/i })).toBeDisabled();
  });

  it('stays closed when the reward was already claimed today', async () => {
    rewardsApi.daily.mockResolvedValue(dailyStatus({ canClaim: false, week: week(2, true) }));
    const store = createStore();
    renderWithProviders(<DailyRewardModal />, { store });
    await act(async () => { await store.dispatch(fetchDaily()); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('CoinChip', () => {
  it('shows the balance, counts up on change and flashes the delta', async () => {
    rewardsApi.wallet.mockResolvedValue({ balance: 500, totalEarned: 500, totalSpent: 0 });
    const store = createStore();
    renderWithProviders(<CoinChip />, { store });
    expect(screen.getByTestId('coin-balance')).toHaveTextContent('--');
    await act(async () => { await store.dispatch(fetchWallet()); });
    await waitFor(() => expect(screen.getByTestId('coin-balance')).toHaveTextContent('500'));
    act(() => { store.dispatch(walletUpdated({ balance: 650, delta: 150, type: 'DAILY_CLAIM' })); });
    expect(screen.getByTestId('coin-delta')).toHaveTextContent('+150');
    await waitFor(() => expect(screen.getByTestId('coin-balance')).toHaveTextContent('650'), { timeout: 2500 });
    expect(screen.getByRole('link', { name: /coin balance 650/i })).toHaveAttribute('href', '/wallet');
  });

  it('is driven by the socket walletUpdated event', () => {
    const store = createStore();
    const h = buildHandlers(store.dispatch, store.getState);
    h.walletUpdated({ balance: 42, delta: 42, type: 'SIGNUP_BONUS' });
    expect(store.getState().wallet.balance).toBe(42);
    h.levelUp({ level: 3, reward: 150 });
    expect(store.getState().level.celebration).toEqual({ level: 3, reward: 150 });
    h.achievementUnlocked({ key: 'first_win', title: 'First Win', rewardCoins: 100 });
    expect(store.getState().achievements.unlockedKeys).toContain('first_win');
  });
});

const ACH = [
  { key: 'first_win', title: 'First Win', description: 'Win your first match.', icon: 'trophy', category: 'WINS', target: 1, rewardCoins: 100, rewardXp: 40, progress: 1, percent: 100, status: 'COMPLETED' },
  { key: 'win_10', title: 'Rising Star', description: 'Win 10 matches.', icon: 'medal', category: 'WINS', target: 10, rewardCoins: 200, rewardXp: 80, progress: 4, percent: 40, status: 'IN_PROGRESS' },
  { key: 'level_5', title: 'Level 5', description: 'Reach level 5.', icon: 'shield', category: 'LEVELS', target: 5, rewardCoins: 200, rewardXp: 0, progress: 0, percent: 0, status: 'LOCKED' },
  { key: 'first_game', title: 'First Game', description: 'Finish a match.', icon: 'cards', category: 'MILESTONE', target: 1, rewardCoins: 50, rewardXp: 20, progress: 1, percent: 100, status: 'CLAIMED' },
];

describe('Achievements page', () => {
  it('shows states and claims a completed achievement once', async () => {
    rewardsApi.achievements.mockResolvedValue(ACH);
    rewardsApi.claimAchievement.mockResolvedValue({ claimed: true, alreadyClaimed: false, rewardCoins: 100, rewardXp: 40, balance: 600 });
    rewardsApi.wallet.mockResolvedValue({ balance: 600 });
    const store = createStore();
    renderWithProviders(<Achievements />, { store });
    expect(await screen.findByTestId('ach-first_win')).toHaveAttribute('data-status', 'COMPLETED');
    expect(screen.getByTestId('ach-win_10')).toHaveAttribute('data-status', 'IN_PROGRESS');
    expect(screen.getByTestId('ach-level_5')).toHaveAttribute('data-status', 'LOCKED');
    expect(screen.getByTestId('ach-first_game')).toHaveAttribute('data-status', 'CLAIMED');
    expect(screen.getAllByRole('button', { name: /^claim /i })).toHaveLength(1);
    expect(screen.getByRole('progressbar', { name: /rising star progress/i })).toHaveAttribute('aria-valuenow', '4');
    fireEvent.click(screen.getByRole('button', { name: /claim first win/i }));
    await waitFor(() => expect(screen.getByTestId('ach-first_win')).toHaveAttribute('data-status', 'CLAIMED'));
    expect(rewardsApi.claimAchievement).toHaveBeenCalledWith('first_win');
    expect(store.getState().wallet.balance).toBe(600);
    expect(screen.queryByRole('button', { name: /^claim /i })).toBeNull();
  });

  it('filters by category', async () => {
    rewardsApi.achievements.mockResolvedValue(ACH);
    renderWithProviders(<Achievements />);
    await screen.findByTestId('ach-first_win');
    fireEvent.click(screen.getByRole('tab', { name: 'Levels' }));
    expect(screen.queryByTestId('ach-first_win')).toBeNull();
    expect(screen.getByTestId('ach-level_5')).toBeInTheDocument();
  });
});

describe('themes', () => {
  it('applyThemeVars writes the felt, rim, accent and card back variables', () => {
    const theme = findTheme('crimson-velvet');
    applyThemeVars(theme);
    const root = document.documentElement;
    expect(root.style.getPropertyValue('--felt-base')).toBe(theme.felt.base);
    expect(root.style.getPropertyValue('--rim-color')).toBe(theme.rim.color);
    expect(root.style.getPropertyValue('--theme-accent')).toBe(theme.accent);
    expect(root.style.getPropertyValue('--card-back-image')).toContain(theme.cardBack.primary);
    expect(root.getAttribute('data-table-theme')).toBe('crimson-velvet');
  });

  it('PreviewTable theme switcher swaps the CSS variables on the table', () => {
    renderWithProviders(<PreviewTable />);
    const root = screen.getByTestId('preview-table');
    expect(root.style.getPropertyValue('--felt-base')).toBe(findTheme('classic-green').felt.base);
    fireEvent.click(screen.getByTestId('switch-royal-blue'));
    expect(root.style.getPropertyValue('--felt-base')).toBe(findTheme('royal-blue').felt.base);
    expect(root.getAttribute('data-table-theme')).toBe('royal-blue');
    expect(screen.getByTestId('switch-royal-blue')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('switch-classic-green')).toHaveAttribute('aria-checked', 'false');
    expect(screen.getAllByTestId('level-chip').length).toBeGreaterThan(0);
  });

  it('picker buys a theme then selects it and the active theme follows', async () => {
    const list = (owned, selected) => ({
      selected, balance: 800, level: 1,
      themes: ['classic-green', 'royal-blue'].map((k) => ({ ...findTheme(k), owned: k === 'classic-green' || owned, selected: k === selected, levelOk: true, canBuy: !owned })),
    });
    rewardsApi.themes.mockResolvedValueOnce(list(false, 'classic-green')).mockResolvedValue(list(true, 'classic-green'));
    rewardsApi.buyTheme.mockResolvedValue({ purchased: true, balance: 500 });
    rewardsApi.selectTheme.mockResolvedValue({ selected: 'royal-blue' });
    const store = createStore();
    renderWithProviders(<ThemePicker />, { store });
    await act(async () => { await store.dispatch(fetchThemes()); });
    store.dispatch(balanceSet(800));
    const card = screen.getByTestId('theme-royal-blue');
    fireEvent.click(card.querySelector('.btn'));
    expect(screen.getByTestId('purchase-modal')).toHaveTextContent('Royal Blue');
    expect(rewardsApi.buyTheme).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(rewardsApi.buyTheme).toHaveBeenCalledWith('royal-blue'));
    await waitFor(() => expect(screen.getByTestId('theme-royal-blue').querySelector('.btn')).toHaveTextContent('Use'));
    fireEvent.click(screen.getByTestId('theme-royal-blue').querySelector('.btn'));
    await waitFor(() => expect(screen.getByTestId('selected-royal-blue')).toBeInTheDocument());
    expect(selectActiveTheme(store.getState()).key).toBe('royal-blue');
  });
});

describe('level helpers and badge', () => {
  it('matches the backend curve', () => {
    expect(xpForLevel(1)).toBe(100);
    expect(xpForLevel(2)).toBe(300);
    expect(levelFromXp(99)).toBe(1);
    expect(levelFromXp(300)).toBe(3);
  });
  it('shows a level chip on avatars that carry a level', () => {
    renderWithProviders(<PlayerAvatar player={{ username: 'Zed', avatar: 'avatar-1', level: 9 }} />);
    expect(screen.getByTestId('level-chip')).toHaveTextContent('9');
  });
});
