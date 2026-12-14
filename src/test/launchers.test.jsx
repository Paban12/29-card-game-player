import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

vi.mock('../features/missions/missionsSlice', async (orig) => {
  const mod = await orig();
  return { ...mod, fetchSpin: () => ({ type: 'noop/fetchSpin' }) };
});
vi.mock('../components/home/LuckySpin', () => ({ default: () => <div data-testid="wheel">wheel</div> }));

import RewardLaunchers from '../components/home/RewardLaunchers';

const mkStore = (spin) => configureStore({ reducer: { missions: () => ({ spin }) } });

describe('reward launchers', () => {
  it('daily tile opens the daily modal and shows Claim when ready', () => {
    const store = mkStore({ canSpin: true });
    const spy = vi.spyOn(store, 'dispatch');
    render(<Provider store={store}><RewardLaunchers daily={{ canClaim: true, todayReward: 75 }} /></Provider>);
    expect(screen.getByTestId('daily-card')).toHaveTextContent('Claim');
    expect(screen.getByTestId('daily-countdown')).toHaveTextContent('75 coins ready');
    fireEvent.click(screen.getByTestId('daily-card'));
    expect(spy.mock.calls.some(([a]) => String(a?.type || '').includes('rewards'))).toBe(true);
  });

  it('spin tile opens the wheel in a modal and closes with Escape', () => {
    render(<Provider store={mkStore({ canSpin: true })}><RewardLaunchers daily={{ canClaim: false, nextClaimAt: new Date(Date.now() + 60000).toISOString() }} /></Provider>);
    expect(screen.queryByTestId('spin-modal')).toBeNull();
    fireEvent.click(screen.getByTestId('spin-launcher'));
    expect(screen.getByTestId('spin-modal')).toBeInTheDocument();
    expect(screen.getByTestId('wheel')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByTestId('spin-modal')).toBeNull();
  });
});
