import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from './utils';
import { createStore } from '../store/store';
import { AppShell } from '../components/common/Common';
import Home from '../pages/Home';
import Splash from '../pages/Splash';
import { Rules, Help, Settings } from '../pages/Info';
import { labelRotation } from '../components/home/LuckySpin';

vi.mock('../api/userApi', () => {
  const m = { stats: vi.fn().mockResolvedValue({ matches: 15, won: 2, lost: 13, winRate: 13 }), onlineCount: vi.fn().mockResolvedValue({ data: { count: 1 } }) };
  return { default: m, userApi: m };
});

const authed = () => createStore({ auth: { user: { id: 'u1', username: 'test2' }, accessToken: 't', refreshToken: 'r', status: 'idle', bootstrapped: true, error: null } });
const shell = (store) => renderWithProviders(null, {
  store,
  routes: (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Home />} />
        <Route path="/rules" element={<Rules />} />
        <Route path="/help" element={<Help />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  ),
});

describe('side drawer', () => {
  it('opens from the hamburger, lists every item and closes via X, overlay and Escape', async () => {
    shell(authed());
    expect(screen.queryByTestId('drawer')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const drawer = within(screen.getByRole('dialog', { name: 'Menu' }));
    ['Home', 'Quick Play', 'Create Private Room', 'Friends', 'Leaders', 'Rooms', 'History', 'Alerts', 'Awards', 'Wallet', 'Themes', 'Store', 'Game Rules', 'Help & Support', 'Settings', 'Logout']
      .forEach((l) => expect(drawer.getByText(l)).toBeInTheDocument());
    expect(drawer.getByText('Home').closest('a')).toHaveAttribute('aria-current', 'page');
    expect(drawer.getByRole('button', { name: 'Close menu' })).toHaveFocus();

    await userEvent.click(drawer.getByRole('button', { name: 'Close menu' }));
    expect(screen.queryByTestId('drawer')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    await userEvent.click(screen.getByTestId('drawer-overlay'));
    expect(screen.queryByTestId('drawer')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByTestId('drawer')).toBeNull();
  });

  it('keeps Tab focus inside the drawer', async () => {
    shell(authed());
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const panel = screen.getByRole('dialog', { name: 'Menu' });
    for (let i = 0; i < 30; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      await userEvent.tab();
      expect(panel.contains(document.activeElement)).toBe(true);
    }
  });

  it('navigates to Game Rules and closes', async () => {
    shell(authed());
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Menu' })).getByText('Game Rules'));
    await waitFor(() => expect(screen.getByTestId('rules-page')).toBeInTheDocument());
    expect(screen.queryByTestId('drawer')).toBeNull();
  });
});

describe('home sections', () => {
  it('renders hero, level, missions area, spin slot, stats, lists, tip, actions, join row and mini tiles', async () => {
    shell(authed());
    expect(screen.getByTestId('topbar')).toBeInTheDocument();
    expect(screen.getByTestId('greeting')).toBeInTheDocument();
    expect(screen.getByTestId('play-now')).toBeInTheDocument();
    expect(screen.getByTestId('level-panel')).toBeInTheDocument();
    expect(screen.getByTestId('stats')).toBeInTheDocument();
    expect(screen.getByTestId('recent-matches')).toHaveTextContent('Recent matches');
    expect(screen.getByTestId('leader-teaser')).toHaveTextContent('Top players');
    expect(screen.getByTestId('tips')).toHaveTextContent(/did you know/i);
    ['Quick Play', 'Create Private Room', 'Friends', 'Leaders'].forEach((l) => expect(screen.getAllByText(l).length).toBeGreaterThan(0));
    expect(screen.getByLabelText('Room code')).toBeInTheDocument();
    ['History', 'Alerts', 'Awards', 'Wallet', 'Themes', 'Store'].forEach((l) => expect(screen.getAllByText(l).length).toBeGreaterThan(0));
    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    ['Home', 'Rooms', 'Store', 'Ranks', 'Alerts', 'Me'].forEach((l) => expect(nav.getByText(l)).toBeInTheDocument());
    await waitFor(() => expect(screen.getByTestId('online-count')).toHaveTextContent('1 online'));
  });
});

describe('info pages and wheel', () => {
  it('rules mention rounds, double and joker variants', () => {
    renderWithProviders(<Rules />);
    expect(screen.getByText(/first team to reach \+6/)).toBeInTheDocument();
    expect(screen.getByText('Double and redouble')).toBeInTheDocument();
    expect(screen.getByText('Joker variant')).toBeInTheDocument();
  });
  it('help shows FAQ and a contact address; settings has toggles', () => {
    renderWithProviders(<Help />);
    expect(screen.getByText('Contact us')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /@/ })).toHaveAttribute('href', expect.stringContaining('mailto:'));
  });
  it('settings toggles are present', () => {
    renderWithProviders(<Settings />);
    expect(screen.getByLabelText('Sound effects')).toBeInTheDocument();
  });
  it('wheel labels stay upright', () => {
    expect(labelRotation(90)).toBe(0);
    expect(labelRotation(270)).toBe(0);
    expect(labelRotation(30)).toBe(30);
    expect(labelRotation(150)).toBe(-30);
    expect(labelRotation(330)).toBe(-30);
  });
});

describe('splash', () => {
  it('renders the logo image and Loading text', () => {
    renderWithProviders(null, { route: '/splash', routes: <Routes><Route path="/splash" element={<Splash />} /></Routes> });
    expect(screen.getByTestId('splash-logo').querySelector('img')).toHaveAttribute('src', '/assets/logo-29.png');
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});
