import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import PlayerHand, { SWIPE_PLAY_PX } from '../components/game/PlayerHand';

// jsdom has no PointerEvent, so coordinates would be dropped. Use MouseEvent as the base.
if (typeof window.PointerEvent === 'undefined') {
  class PE extends MouseEvent { constructor(type, p = {}) { super(type, p); this.pointerId = p.pointerId ?? 1; } }
  window.PointerEvent = PE;
}

const swipe = (el, dy, dx = 0) => {
  fireEvent.pointerDown(el, { pointerId: 1, clientX: 100, clientY: 300 });
  fireEvent.pointerMove(el, { pointerId: 1, clientX: 100 + dx / 2, clientY: 300 + dy / 2 });
  fireEvent.pointerMove(el, { pointerId: 1, clientX: 100 + dx, clientY: 300 + dy });
  fireEvent.pointerUp(el, { pointerId: 1, clientX: 100 + dx, clientY: 300 + dy });
};

describe('swipe up to play', () => {
  const base = { cards: ['JH', '9S'], legalCards: ['JH', '9S'], myTurn: true, canPlay: true };

  it('plays a legal card swiped up past the threshold', () => {
    const onPlay = vi.fn();
    render(<PlayerHand {...base} onPlay={onPlay} onSelect={() => {}} />);
    swipe(screen.getByTestId('hand-slot-JH'), -(SWIPE_PLAY_PX + 10));
    expect(onPlay).toHaveBeenCalledWith('JH');
  });

  it('does not play on a short swipe or sideways drag', () => {
    const onPlay = vi.fn();
    render(<PlayerHand {...base} onPlay={onPlay} onSelect={() => {}} />);
    swipe(screen.getByTestId('hand-slot-JH'), -20);
    swipe(screen.getByTestId('hand-slot-9S'), -5, 80);
    expect(onPlay).not.toHaveBeenCalled();
  });

  it('does not play an illegal card, when paused, or off-turn', () => {
    const onPlay = vi.fn();
    const { rerender } = render(<PlayerHand {...base} legalCards={['9S']} onPlay={onPlay} />);
    swipe(screen.getByTestId('hand-slot-JH'), -100);
    rerender(<PlayerHand {...base} paused onPlay={onPlay} />);
    swipe(screen.getByTestId('hand-slot-JH'), -100);
    rerender(<PlayerHand {...base} myTurn={false} onPlay={onPlay} />);
    swipe(screen.getByTestId('hand-slot-JH'), -100);
    expect(onPlay).not.toHaveBeenCalled();
  });

  it('shows the hint only on my turn', () => {
    const { rerender } = render(<PlayerHand {...base} />);
    expect(screen.getByText(/swipe up or tap twice/i)).toBeInTheDocument();
    rerender(<PlayerHand {...base} myTurn={false} />);
    expect(screen.queryByText(/swipe up or tap twice/i)).toBeNull();
  });
});
