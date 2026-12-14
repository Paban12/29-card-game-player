import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, screen, fireEvent } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import Onboarding, { SLIDES, AUTO_MS } from '../pages/Onboarding';
import { renderWithProviders } from './utils';

describe('onboarding', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });
  const view = () => renderWithProviders(null, { route: '/onboarding', routes: (
    <Routes><Route path="/onboarding" element={<Onboarding />} /><Route path="/login" element={<div>login-page</div>} /></Routes>
  ) });

  it('shows 3 slides in the designed order', () => {
    view();
    expect(SLIDES.map((s) => s.hi)).toEqual(['Partner', 'Card Points', 'Hidden Trump', '6 Round Match', 'Table']);
    expect(screen.getByTestId('ob-slide-4')).toBeTruthy();
  });
  it('auto advances the dots and loops', () => {
    view();
    const on = () => document.querySelector('.ob__dots button.on').getAttribute('aria-label');
    expect(on()).toBe('Go to slide 1');
    act(() => { vi.advanceTimersByTime(AUTO_MS + 50); });
    expect(on()).toBe('Go to slide 2');
    act(() => { vi.advanceTimersByTime(AUTO_MS * 4 + 100); });
    expect(on()).toBe('Go to slide 1');
  });
  it('Get Started only on last slide and finishes to login', () => {
    view();
    expect(screen.queryByTestId('ob-start')).toBeNull();
    fireEvent.click(screen.getByLabelText('Go to slide 5'));
    fireEvent.click(screen.getByTestId('ob-start'));
    expect(screen.queryByText('login-page')).not.toBeNull();
  });
  it('Skip goes to login', () => {
    view();
    fireEvent.click(screen.getByTestId('ob-skip'));
    expect(screen.queryByText('login-page')).not.toBeNull();
  });
});



