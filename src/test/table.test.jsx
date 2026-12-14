import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ScoreSixCard from '../components/game/ScoreSixCard';
import TrumpTwoCard from '../components/game/TrumpTwoCard';
import TrumpIndicator from '../components/game/TrumpIndicator';
import PlayerAvatar from '../components/game/PlayerAvatar';
import PlayerSeat from '../components/game/PlayerSeat';

describe('ScoreSixCard', () => {
  it('is a red six with a + sign for positive scores', () => {
    render(<ScoreSixCard team="A" score={3} isMine />);
    const card = screen.getByTestId('score-six-A');
    expect(card).toHaveAttribute('data-color', 'red');
    expect(card).toHaveClass('six--red');
    expect(screen.getByTestId('match-A')).toHaveTextContent('+3');
    expect(screen.getByTestId('my-team-A')).toBeInTheDocument();
    expect(card).toHaveAttribute('aria-label', expect.stringContaining('P1+P3'));
  });

  it('is a red six showing 0 for a zero score', () => {
    render(<ScoreSixCard team="B" score={0} />);
    expect(screen.getByTestId('score-six-B')).toHaveAttribute('data-color', 'red');
    expect(screen.getByTestId('match-B').textContent).toBe('0');
  });

  it('is a black six with a - sign for negative scores', () => {
    render(<ScoreSixCard team="B" score={-2} />);
    const card = screen.getByTestId('score-six-B');
    expect(card).toHaveAttribute('data-color', 'black');
    expect(card).toHaveClass('six--black');
    expect(screen.getByTestId('match-B').textContent).toBe('-2');
    expect(screen.queryByTestId('my-team-B')).not.toBeInTheDocument();
  });
});

describe('TrumpTwoCard / TrumpIndicator', () => {
  it('shows a face-down card with a hidden label while the suit is unknown', () => {
    render(<TrumpTwoCard suit={null} />);
    expect(screen.getByTestId('trump-two-hidden')).toBeInTheDocument();
    expect(screen.getByText('Hidden trump')).toBeInTheDocument();
    expect(screen.queryByTestId('trump-two-face')).not.toBeInTheDocument();
  });

  it('shows the 2 of the trump suit face-up when known or revealed', () => {
    const { rerender } = render(<TrumpTwoCard suit="H" revealed />);
    const face = screen.getByTestId('trump-two-face');
    expect(face).toHaveClass('two--red');
    expect(face).toHaveAttribute('aria-label', expect.stringContaining('2 of Hearts'));
    expect(screen.queryByTestId('trump-two-hidden')).not.toBeInTheDocument();
    rerender(<TrumpTwoCard suit="S" />);
    expect(screen.getByTestId('trump-two-face')).toHaveClass('two--black');
  });

  it('indicator shows multiplier and contract next to the card', () => {
    render(<TrumpIndicator trump={{ selected: true, revealed: false, suit: null }} contract={{ amount: 18, teamId: 'B' }} multiplier={2} />);
    expect(screen.getByTestId('trump-two-hidden')).toBeInTheDocument();
    expect(screen.getByTestId('trump-multiplier')).toHaveTextContent('x2');
    expect(screen.getByTestId('trump-contract')).toHaveTextContent('Bid 18');
    expect(screen.getByTestId('trump-contract')).toHaveTextContent('Team B');
  });
});

describe('avatar turn timer ring', () => {
  const player = { seat: 1, username: 'bob' };
  const soon = () => new Date(Date.now() + 9500).toISOString();

  it('renders the ring with seconds only for the active seat', () => {
    const { rerender } = render(<PlayerAvatar player={player} ring active deadline={soon()} />);
    expect(screen.getByTestId('avatar-timer-ring')).toBeInTheDocument();
    expect(screen.getByTestId('avatar-timer')).toHaveTextContent(/^(9|10)s$/);
    rerender(<PlayerAvatar player={player} ring active={false} deadline={soon()} />);
    expect(screen.queryByTestId('avatar-timer-ring')).not.toBeInTheDocument();
    expect(screen.queryByTestId('avatar-timer')).not.toBeInTheDocument();
  });

  it('turns red and pulses in the last 5 seconds', () => {
    render(<PlayerAvatar player={player} ring active deadline={new Date(Date.now() + 3000).toISOString()} />);
    const ring = screen.getByTestId('avatar-timer-ring');
    expect(ring).toHaveAttribute('data-tone', 'red');
    expect(ring.getAttribute('class')).toContain('avatar-timer__ring--pulse');
  });

  it('seat shows the ring only when it is that seat\'s turn', () => {
    const p = { seat: 2, username: 'amy', isRobot: true, cardCount: 3, connected: true };
    const d = soon();
    const { rerender } = render(<PlayerSeat player={p} position="top" isTurn deadline={d} />);
    expect(screen.getByTestId('avatar-timer')).toBeInTheDocument();
    expect(screen.getByTestId('robot-2')).toBeInTheDocument();
    rerender(<PlayerSeat player={p} position="top" isTurn={false} deadline={null} />);
    expect(screen.queryByTestId('avatar-timer')).not.toBeInTheDocument();
  });
});

describe('ScoreSixCard pip cover', () => {
  const count = (id) => screen.queryAllByTestId(id).length;
  it('-2 shows 2 black pips and hides 4 under card back', () => {
    render(<ScoreSixCard team="A" score={-2} />);
    expect(count('six-pip-shown')).toBe(2);
    expect(count('six-pip-hidden')).toBe(4);
    expect(screen.getByTestId('score-six-A').dataset.color).toBe('black');
  });
  it('+3 shows 3 red pips and hides 3', () => {
    render(<ScoreSixCard team="B" score={3} />);
    expect(count('six-pip-shown')).toBe(3);
    expect(count('six-pip-hidden')).toBe(3);
    expect(screen.getByTestId('score-six-B').dataset.color).toBe('red');
  });
  it('0 hides all 6, and 9 caps at 6 shown', () => {
    const { unmount } = render(<ScoreSixCard score={0} />);
    expect(count('six-pip-hidden')).toBe(6);
    unmount();
    render(<ScoreSixCard score={9} />);
    expect(count('six-pip-shown')).toBe(6);
  });
});
