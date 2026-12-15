import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from './utils';
import { createStore } from '../store/store';
import { AppShell } from '../components/common/Common';
import Home from '../pages/Home';
import SectionBoundary from '../components/common/SectionBoundary';
import { releaseStaleBodyLock } from '../utils/useBodyLock';

vi.mock('../api/userApi', () => {
  const m = { stats: vi.fn().mockResolvedValue({ matches: 3, won: 1, lost: 2, winRate: 33 }), onlineCount: vi.fn().mockResolvedValue({ data: { count: 1 } }) };
  return { default: m, userApi: m };
});
// one Home section blows up
vi.mock('../components/home/HomeWidgets', async (orig) => {
  const real = await orig();
  return { ...real, MissionsCard: () => { throw new Error('boom'); } };
});

const authed = () => createStore({ auth: { user: { id: 'u1', username: 'tester' }, accessToken: 't', refreshToken: 'r', status: 'idle', bootstrapped: true, error: null } });

afterEach(() => { document.body.className = ''; });

describe('Home never goes blank', () => {
  it('still renders the other sections when one section throws', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderWithProviders(null, { store: authed(), routes: <Routes><Route element={<AppShell />}><Route path="/" element={<Home />} /></Route></Routes> });
    expect(screen.getByTestId('topbar')).toBeInTheDocument();
    expect(screen.getByLabelText('Welcome')).toBeInTheDocument();
    expect(screen.getByTestId('reward-launchers')).toBeInTheDocument();
    expect(screen.getByText('Quick Play')).toBeInTheDocument();
    spy.mockRestore();
  });

  it('releases a scroll lock left behind when no modal is open, but keeps it while one is', () => {
    document.body.classList.add('modal-open');
    expect(releaseStaleBodyLock()).toBe(true);
    expect(document.body).not.toHaveClass('modal-open');
    document.body.classList.add('modal-open');
    const dlg = document.createElement('div');
    dlg.setAttribute('aria-modal', 'true');
    document.body.appendChild(dlg);
    expect(releaseStaleBodyLock()).toBe(false);
    expect(document.body).toHaveClass('modal-open');
    dlg.remove();
  });

  it('Home mount clears a stale lock', () => {
    document.body.classList.add('modal-open');
    renderWithProviders(null, { store: authed(), routes: <Routes><Route path="/" element={<Home />} /></Routes> });
    expect(document.body).not.toHaveClass('modal-open');
  });

  it('SectionBoundary shows a retry note when not quiet', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Bad = () => { throw new Error('x'); };
    render(<SectionBoundary name="Stats"><Bad /></SectionBoundary>);
    expect(screen.getByTestId('section-failed-Stats')).toBeInTheDocument();
    spy.mockRestore();
  });
});
