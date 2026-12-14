import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, act } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from './utils';
import { rankForLevel, greetingFor, formatCountdown } from '../utils/rank';
import { targetRotation } from '../components/home/LuckySpin';
import { MissionsCard, StatsRing, RankBadge, TipsCarousel, DailyRewardCard } from '../components/home/HomeWidgets';
import Splash, { SPLASH_FAST_MS, SPLASH_MS, SPLASH_FADE_MS } from '../pages/Splash';
import missionsReducer, { missionProgress, fetchMissions } from '../features/missions/missionsSlice';

describe('rank helpers', () => {
  it('maps levels to tiers and next tier', () => {
    expect(rankForLevel(1).key).toBe('Bronze');
    expect(rankForLevel(5).key).toBe('Silver');
    expect(rankForLevel(12).key).toBe('Gold');
    expect(rankForLevel(25).key).toBe('Diamond');
    expect(rankForLevel(25).next).toBeNull();
    expect(rankForLevel(3).next).toEqual({ key: 'Silver', level: 5, levelsToGo: 2 });
  });
  it('greets by hour and formats countdowns', () => {
    expect(greetingFor(8)).toBe('Good morning');
    expect(greetingFor(14)).toBe('Good afternoon');
    expect(greetingFor(19)).toBe('Good evening');
    expect(formatCountdown(3725000)).toBe('01:02:05');
    expect(formatCountdown(-5)).toBe('00:00:00');
  });
});

describe('lucky spin geometry', () => {
  it('stops the chosen segment under the pointer after full turns', () => {
    // 6 segments of 60deg: segment 0 centre is 30deg clockwise from the pointer
    expect(targetRotation(0, 6, 5) % 360).toBe(330);
    expect(targetRotation(3, 6, 5) % 360).toBe(150);
    expect(targetRotation(2, 6, 0)).toBe(210);
  });
});

describe('missions', () => {
  const daily = { resetsAt: new Date(Date.now() + 3600e3).toISOString(), missions: [
    { id: 'm1', key: 'play_2_games', title: 'Play 2 games', description: 'Finish two matches today.', icon: 'cards', target: 2, progress: 1, rewardCoins: 60, status: 'IN_PROGRESS' },
    { id: 'm2', key: 'bid_20', title: 'Bold bidder', description: 'Bid 20+', icon: 'bid', target: 1, progress: 1, rewardCoins: 70, status: 'COMPLETED' },
    { id: 'm3', key: 'win_1_game', title: 'Winner', description: 'Win', icon: 'trophy', target: 1, progress: 1, rewardCoins: 100, status: 'CLAIMED' },
  ] };
  it('shows progress, a claim button only for completed missions and a tick for claimed ones', () => {
    renderWithProviders(<MissionsCard missions={daily} />);
    expect(screen.getByTestId('mission-play_2_games')).toHaveTextContent('1/2');
    expect(screen.getByRole('progressbar', { name: 'Play 2 games' })).toHaveAttribute('aria-valuenow', '1');
    expect(screen.getByTestId('mission-bid_20').querySelector('button')).not.toBeNull();
    expect(screen.getByTestId('mission-play_2_games').querySelector('button')).toBeNull();
    expect(screen.getByLabelText('Claimed')).toBeInTheDocument();
  });
  it('reducer applies live progress and completes a mission', () => {
    let s = missionsReducer(undefined, { type: fetchMissions.fulfilled.type, payload: daily });
    s = missionsReducer(s, missionProgress({ id: 'm1', progress: 2, target: 2 }));
    expect(s.daily.missions[0]).toMatchObject({ progress: 2, status: 'COMPLETED' });
  });
});

describe('widgets', () => {
  it('stats ring shows win rate and counts', () => {
    renderWithProviders(<StatsRing matches={10} won={6} lost={4} rate={60} />);
    expect(screen.getByTestId('stats')).toHaveTextContent('60%');
    expect(screen.getByRole('img', { name: 'Win rate 60 percent' })).toBeInTheDocument();
  });
  it('rank badge exposes the tier', () => {
    renderWithProviders(<RankBadge level={10} />);
    expect(screen.getByTestId('rank-badge')).toHaveAttribute('data-rank', 'Gold');
  });
  it('daily card shows a countdown when claimed', () => {
    renderWithProviders(<DailyRewardCard daily={{ canClaim: false, week: [], nextClaimAt: new Date(Date.now() + 7200e3).toISOString() }} />);
    expect(screen.getByTestId('daily-countdown').textContent).toMatch(/Next in 01:5\d:\d\d|Next in 02:00:0\d/);
  });
  it('tips carousel dots switch the tip', () => {
    renderWithProviders(<TipsCarousel tips={['one', 'two']} />);
    expect(screen.getByTestId('tip-text')).toHaveTextContent('one');
    act(() => { screen.getByLabelText('Tip 2').click(); });
    expect(screen.getByTestId('tip-text')).toHaveTextContent('two');
  });
});

describe('splash hand-off', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  it('shows a tip and progress, then navigates to onboarding after the load time', () => {
    renderWithProviders(null, { route: '/splash', routes: (
      <Routes><Route path="/splash" element={<Splash />} /><Route path="/onboarding" element={<div>onboarding-page</div>} /></Routes>
    ) });
    expect(screen.getByTestId('splash-tip').textContent.length).toBeGreaterThan(10);
    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(SPLASH_MS + SPLASH_FADE_MS + 50); });
    expect(screen.queryByText('onboarding-page')).not.toBeNull();
    expect(SPLASH_FAST_MS).toBeLessThan(SPLASH_MS);
  });
});
