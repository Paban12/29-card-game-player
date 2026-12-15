import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import PlayerSeat from '../components/game/PlayerSeat';
import GameTable from '../components/game/GameTable';
import GameStatus from '../components/game/GameStatus';
import { RoundMeter } from '../components/game/RoundMeter';
import TrumpIndicator, { ContractCenter } from '../components/game/TrumpIndicator';
import TeamScoreboard from '../components/game/TeamScoreboard';
import { toastKindFor, ToastBody, ToastIcon, installToastEnhancer } from '../utils/toastConfig';
import { sampleGame } from './utils';

const inSecs = (n) => new Date(Date.now() + n * 1000).toISOString();
const me = { seat: 0, username: 'Pavan', isRobot: false, connected: true, cardCount: 8 };

describe('my seat on my turn', () => {
  it('bottom seat with isTurn renders the name text', () => {
    render(<PlayerSeat player={me} position="bottom" isTurn deadline={inSecs(20)} />);
    const seat = screen.getByTestId('seat-0');
    expect(seat).toHaveClass('seat--turn', 'seat--bottom');
    expect(seat.querySelector('.seat__name')).toHaveTextContent('Pavan');
  });

  it('renders the countdown ring for my seat when a deadline is present', () => {
    render(<PlayerSeat player={me} position="bottom" isTurn deadline={inSecs(18)} />);
    expect(screen.getByTestId('avatar-timer-ring')).toBeInTheDocument();
    expect(screen.getByTestId('avatar-timer')).toHaveTextContent(/^(17|18)s$/);
  });

  it('GameTable passes the turn deadline to my bottom seat', () => {
    render(<GameTable game={sampleGame({ currentTurnSeat: 0, turnDeadline: inSecs(25) })} />);
    expect(screen.getAllByTestId('avatar-timer-ring')).toHaveLength(1);
    expect(screen.getByTestId('seat-0').querySelector('[data-testid="avatar-timer"]')).not.toBeNull();
  });
});

describe('status bar countdown', () => {
  const turnPlayer = { seat: 0, username: 'Pavan' };
  it('shows "Your turn" with seconds and a progress bar', () => {
    render(<GameStatus phase="GAME_PLAYING" turnPlayer={turnPlayer} isMyTurn trickNumber={1} deadline={inSecs(18)} />);
    expect(screen.getByTestId('game-status')).toHaveTextContent('Your turn');
    expect(screen.getByTestId('turn-countdown-secs')).toHaveTextContent(/^(17|18)s$/);
    expect(screen.getByTestId('turn-countdown')).toHaveAttribute('data-tone', 'green');
  });
  it('turns red under 5 seconds', () => {
    render(<GameStatus phase="BIDDING" turnPlayer={turnPlayer} isMyTurn deadline={inSecs(3)} />);
    expect(screen.getByTestId('turn-countdown')).toHaveAttribute('data-tone', 'red');
  });
  it('is hidden when it is not my turn or there is no deadline', () => {
    const { rerender } = render(<GameStatus phase="GAME_PLAYING" turnPlayer={{ seat: 1, username: 'bob' }} isMyTurn={false} deadline={inSecs(10)} />);
    expect(screen.queryByTestId('turn-countdown')).not.toBeInTheDocument();
    rerender(<GameStatus phase="GAME_PLAYING" turnPlayer={turnPlayer} isMyTurn deadline={null} />);
    expect(screen.queryByTestId('turn-countdown')).not.toBeInTheDocument();
  });
});

describe('header and score strip', () => {
  it('round meter: red cells for a positive score, black cells for a negative one, goal is +6', () => {
    render(<RoundMeter matchScore={{ A: 2, B: -3 }} redBlack={{ A: { red: 2, black: 0 }, B: { red: 0, black: 3 } }} target={6} myTeam="A" />);
    expect(screen.getByTestId('meter-goal')).toHaveTextContent('First to +6');
    expect(screen.getAllByTestId('meter-on-red')).toHaveLength(2);
    expect(screen.getAllByTestId('meter-on-black')).toHaveLength(3);
    expect(screen.getByTestId('meter-net-A')).toHaveTextContent('+2');
    expect(screen.getByTestId('meter-net-B')).toHaveTextContent('-3');
  });
  it('contract centre shows bid, team and a multiplier class', () => {
    render(<ContractCenter contract={{ amount: 18, teamId: 'A' }} multiplier={4} />);
    expect(screen.getByTestId('contract-center')).toHaveClass('vs-box--x4');
    expect(screen.getByTestId('trump-contract')).toHaveTextContent('Bid 18');
    expect(screen.getByTestId('trump-multiplier')).toHaveTextContent('x4');
  });
  it('strip layout puts the centre between both teams; trump can drop its meta', () => {
    render(<>
      <TeamScoreboard scores={{ A: { points: 1, tricks: 0 }, B: { points: 2, tricks: 1 } }} matchScore={{ A: 1, B: -1 }} myTeam="A" centre={<ContractCenter contract={null} multiplier={1} />} />
      <TrumpIndicator trump={{ selected: false }} showMeta={false} />
    </>);
    expect(screen.getByTestId('my-team-A')).toBeInTheDocument();
    expect(screen.getByTestId('contract-center')).toBeInTheDocument();
    expect(screen.queryByTestId('scoreboard-toggle')).not.toBeInTheDocument();
  });
});

describe('toasts', () => {
  it('maps messages to game-specific kinds', () => {
    expect(toastKindFor('Wallet credited +50 coins')).toBe('coin');
    expect(toastKindFor('Achievement unlocked: First Win')).toBe('trophy');
    expect(toastKindFor('A robot player joined')).toBe('robot');
    expect(toastKindFor('Trick won')).toBe('cards');
    expect(toastKindFor('hello')).toBeNull();
  });
  it('renders title + message and a kind icon', () => {
    const { container } = render(<><ToastIcon type="success" kind="coin" /><ToastBody message="+50 coins" kind="coin" type="success" /></>);
    expect(container.querySelector('.game-toast__icon--coin')).toBeInTheDocument();
    expect(screen.getByText('Wallet')).toBeInTheDocument();
    expect(screen.getByText('+50 coins')).toBeInTheDocument();
  });
  it('enhancer wraps string toasts once and keeps non-strings untouched', () => {
    const calls = [];
    const t = { info: (c, o) => calls.push([c, o]), success: vi.fn(), warn: vi.fn(), error: vi.fn() };
    installToastEnhancer(t);
    installToastEnhancer(t);
    t.info('A robot player joined', { toastId: 'x' });
    expect(calls).toHaveLength(1);
    expect(calls[0][1]).toMatchObject({ toastId: 'x' });
    expect(calls[0][1].className).toContain('game-toast--k-robot');
    const node = <b>custom</b>;
    t.info(node);
    expect(calls[1][0]).toBe(node);
  });
});
