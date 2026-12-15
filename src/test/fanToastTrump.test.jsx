import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PlayerSeat from '../components/game/PlayerSeat';
import PlayerHand from '../components/game/PlayerHand';
import TrumpSelectPopup from '../components/game/TrumpSelectPopup';
import { fanAngles } from '../utils/fan';
import { handLayout } from '../utils/handLayout';
import { suitSummary } from '../utils/cards';
import { toastContainerProps, ToastIcon } from '../utils/toastConfig';

const player = (n, extra = {}) => ({ seat: 2, username: 'amy', cardCount: n, cardBack: 'mandala', connected: true, ...extra });

describe('curved opponent card fan', () => {
  it('renders N backs with symmetric rotations and the equipped back', () => {
    render(<PlayerSeat player={player(5)} position="top" />);
    const cards = screen.getAllByTestId('back-fan-card');
    expect(cards).toHaveLength(5);
    const rots = cards.map((c) => parseFloat(c.style.getPropertyValue('--rot')));
    expect(rots[0]).toBeLessThan(0);
    expect(rots[4]).toBeGreaterThan(0);
    expect(rots[0]).toBeCloseTo(-rots[4]);
    expect(rots[2]).toBeCloseTo(0);
    expect(screen.getAllByTestId('card-back')[0]).toHaveAttribute('data-back', 'mandala');
  });
  it('caps the total spread at 60deg and turns each seat toward the table centre', () => {
    const a = fanAngles(8);
    expect(a[7] - a[0]).toBeLessThanOrEqual(60.01);
    const { unmount } = render(<PlayerSeat player={player(4)} position="left" />);
    expect(screen.getByTestId('back-fan-2').firstChild.style.getPropertyValue('--face')).toBe('90deg');
    unmount();
    render(<PlayerSeat player={player(4)} position="right" />);
    expect(screen.getByTestId('back-fan-2').firstChild.style.getPropertyValue('--face')).toBe('-90deg');
  });
  it('top fan opens downward and the count updates', () => {
    const { rerender } = render(<PlayerSeat player={player(4)} position="top" />);
    expect(screen.getByTestId('back-fan-2').firstChild.style.getPropertyValue('--face')).toBe('180deg');
    rerender(<PlayerSeat player={player(2)} position="top" />);
    expect(screen.getAllByTestId('back-fan-card')).toHaveLength(2);
  });
  it('my hand uses the shared hand layout angles', () => {
    render(<PlayerHand cards={['JH', '9H', 'AS']} />);
    const slots = screen.getByTestId('player-hand').querySelectorAll('.hand__slot');
    expect(slots[0].style.getPropertyValue('--rot')).toBe(`${handLayout(3, window.innerWidth).angles[0]}deg`);
  });
});

describe('trump modal shows my cards', () => {
  const hand = ['JH', '9H', 'AS', '10D'];
  it('lists my face-up cards and per-suit count and points', async () => {
    render(<TrumpSelectPopup hand={hand} onSelect={() => {}} />);
    expect(screen.getByTestId('trump-hand').querySelectorAll('[data-card]')).toHaveLength(4);
    expect(screen.getByTestId('trump-hint-H')).toHaveTextContent('2 cards \u00B7 5 pts');
    expect(screen.getByTestId('trump-hint-S')).toHaveTextContent('1 card \u00B7 1 pts');
    expect(screen.getByTestId('trump-hint-C')).toHaveTextContent('0 cards \u00B7 0 pts');
  });
  it('also shows them in the 7th-card option view', () => {
    render(<TrumpSelectPopup hand={hand} seventhEnabled onSelect={() => {}} onSeventh={() => {}} />);
    expect(screen.getByTestId('trump-seventh')).toBeInTheDocument();
    expect(screen.getByTestId('trump-hand')).toBeInTheDocument();
  });
  it('still confirms a suit', async () => {
    const onSelect = vi.fn();
    render(<TrumpSelectPopup hand={hand} onSelect={onSelect} />);
    await userEvent.click(screen.getByTestId('trump-suit-H'));
    await userEvent.click(screen.getByTestId('trump-confirm'));
    expect(onSelect).toHaveBeenCalledWith('H');
  });
  it('suitSummary groups and counts points', () => {
    expect(suitSummary(hand).H).toMatchObject({ count: 2, points: 5 });
  });
});

describe('toast container config', () => {
  it('is top-centre, dark, limited and styled per type', () => {
    expect(toastContainerProps).toMatchObject({ position: 'top-center', theme: 'dark', limit: 3, autoClose: 3000 });
    expect(toastContainerProps.toastClassName({ type: 'error' })).toContain('game-toast--error');
    expect(toastContainerProps.className).toBe('game-toast-container');
  });
  it('renders an icon per type', () => {
    const { container } = render(<ToastIcon type="success" />);
    expect(container.querySelector('.game-toast__icon--success')).toBeInTheDocument();
  });
});

describe('toast close fix', () => {
  it('keeps react-toastify default classes so close-on-click and exit animation work', () => {
    const cls = toastContainerProps.toastClassName({ type: 'success', defaultClassName: 'Toastify__toast Toastify__toast--close-on-click' });
    expect(cls).toContain('Toastify__toast--close-on-click');
    expect(cls).toContain('game-toast--success');
    expect(toastContainerProps.closeOnClick).toBe(true);
    expect(toastContainerProps.autoClose).toBeGreaterThan(0);
  });
});
