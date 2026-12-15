import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, fireEvent, act, render } from '@testing-library/react';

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
import ThemePicker from '../components/rewards/ThemePicker';
import PurchaseConfirmModal from '../components/common/PurchaseConfirmModal';
import GameResult from '../components/game/GameResult';
import { fetchThemes } from '../features/themes/themesSlice';
import { balanceSet } from '../features/wallet/walletSlice';
import { findTheme } from '../utils/themes';

beforeEach(() => {
  vi.clearAllMocks();
  document.body.className = '';
});

describe('theme purchase modal', () => {
  const load = async (balance) => {
    rewardsApi.themes.mockResolvedValue({ selected: 'classic-green', level: 5, themes: ['classic-green', 'royal-blue'].map((k) => ({ ...findTheme(k), owned: k === 'classic-green', levelOk: true })) });
    const store = createStore();
    renderWithProviders(<ThemePicker />, { store });
    await act(async () => { await store.dispatch(fetchThemes()); });
    store.dispatch(balanceSet(balance));
    fireEvent.click(screen.getByTestId('theme-royal-blue').querySelector('.btn'));
    return store;
  };

  it('opens with price, balance and balance after, and locks the page', async () => {
    await load(800);
    expect(screen.getByTestId('purchase-modal')).toBeInTheDocument();
    expect(screen.getByTestId('pm-price')).toHaveTextContent('300');
    expect(screen.getByTestId('pm-balance')).toHaveTextContent('800');
    expect(screen.getByTestId('pm-after')).toHaveTextContent('500');
    expect(document.body).toHaveClass('modal-open');
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByTestId('purchase-modal')).toBeNull();
    expect(document.body).not.toHaveClass('modal-open');
    expect(rewardsApi.buyTheme).not.toHaveBeenCalled();
  });

  it('says Not enough coins and links to the daily reward', async () => {
    const store = await load(100);
    expect(screen.getByTestId('insufficient')).toHaveTextContent(/not enough coins/i);
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /daily reward/i }));
    expect(screen.queryByTestId('purchase-modal')).toBeNull();
    expect(store.getState().rewards.modalOpen).toBe(true);
  });
});

describe('PurchaseConfirmModal', () => {
  it('renders nothing when closed', () => {
    render(<PurchaseConfirmModal open={false} item={{ name: 'X', price: 1 }} balance={5} />);
    expect(screen.queryByTestId('purchase-modal')).toBeNull();
  });
});

describe('final result screen', () => {
  const rounds = [
    { round: 1, declarerTeam: 'A', bid: 17, teamPoints: { A: 20, B: 9 }, success: true, multiplier: 1, gamePointsDelta: { A: 1, B: 0 }, matchScore: { A: 1, B: 0 } },
    { round: 2, declarerTeam: 'B', bid: 20, teamPoints: { A: 22, B: 7 }, success: false, multiplier: 2, gamePointsDelta: { A: 0, B: -2 }, matchScore: { A: 1, B: -2 }, hasTrumpPair: true, originalBid: 20, adjustedBid: 16, pairAdjustment: -4, pairOwnerTeam: 'B' },
  ];
  const result = { winnerTeam: 'A', matchScore: { A: 1, B: -2 }, rounds, roundsPlayed: 2 };

  it('shows the win ribbon, team boxes, round rows, pair marker and adjusted bid', () => {
    render(<GameResult result={result} myTeam="A" />);
    expect(screen.getByTestId('result-banner')).toHaveTextContent('You Win!');
    expect(screen.getByText('Team A Wins')).toBeInTheDocument();
    expect(screen.getByTestId('final-A')).toHaveTextContent('1');
    expect(screen.getByText('2 Rounds Played')).toBeInTheDocument();
    expect(screen.getByTestId('round-row-1')).toHaveTextContent('Made');
    const r2 = screen.getByTestId('round-row-2');
    expect(r2).toHaveTextContent('Failed');
    expect(r2).toHaveTextContent('x2');
    expect(r2).toHaveTextContent('16'); // adjusted bid, not the original 20
    expect(screen.getByTestId('round-pair-2')).toHaveTextContent('-4');
    expect(screen.queryByTestId('round-pair-1')).toBeNull();
  });

  it('shows the red-toned "You Lost" ribbon for the losing team', () => {
    render(<GameResult result={result} myTeam="B" />);
    expect(screen.getByTestId('result-banner')).toHaveTextContent('You Lost');
    expect(screen.getByTestId('result-ribbon')).toHaveClass('gr-ribbon--loss');
  });
});
