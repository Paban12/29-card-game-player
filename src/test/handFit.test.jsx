import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import PlayerHand from '../components/game/PlayerHand';
import { handLayout, HAND_PAD } from '../utils/handLayout';

const ALL = ['JH', '9S', 'AD', 'KC', '10H', '7D', 'QS', '8C'];

describe('hand layout fits the screen', () => {
  it.each([320, 360, 412])('fits 1-8 cards at %ipx wide with an even overlap', (w) => {
    for (let n = 1; n <= 8; n += 1) {
      const l = handLayout(n, w, { cardW: 52, cardH: 76 });
      expect(l.extent + 2 * HAND_PAD).toBeLessThanOrEqual(w);
      expect(l.angles).toHaveLength(n);
      if (n > 1) expect(l.step).toBeGreaterThan(14); // every card keeps a usable touch strip
    }
  });
  it('8 cards overlap more than 4 cards on a phone', () => {
    expect(handLayout(8, 360).overlap).toBeLessThan(handLayout(4, 360).overlap);
  });
});

describe('PlayerHand', () => {
  const setWidth = (w) => Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => w });
  it('renders 8 cards with one shared overlap sized from the width', () => {
    setWidth(360);
    render(<PlayerHand cards={ALL} legalCards={ALL} myTurn canPlay onSelect={() => {}} onPlay={() => {}} />);
    const hand = screen.getByTestId('player-hand');
    expect(hand.querySelectorAll('.hand__slot')).toHaveLength(8);
    const ov = parseFloat(hand.style.getPropertyValue('--card-overlap'));
    expect(ov).toBeLessThan(0);
    expect(ov).toBeCloseTo(handLayout(8, 360).overlap, 0);
  });
  it('renders 4 cards with a gentler overlap and keeps a selected card', () => {
    setWidth(360);
    render(<PlayerHand cards={ALL.slice(0, 4)} legalCards={ALL.slice(0, 4)} selected="9S" myTurn canPlay onSelect={() => {}} onPlay={() => {}} />);
    const hand = screen.getByTestId('player-hand');
    expect(hand.querySelectorAll('.hand__slot')).toHaveLength(4);
    expect(screen.getByTestId('hand-slot-9S')).toHaveClass('hand__slot--sel');
    expect(parseFloat(hand.style.getPropertyValue('--card-overlap'))).toBeCloseTo(handLayout(4, 360).overlap, 0);
  });
});
