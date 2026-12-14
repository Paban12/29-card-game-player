import useCountdown, { ringTone } from '../../utils/useCountdown';

const LABEL = {
  WAITING_FOR_PLAYERS: 'Waiting for players',
  PLAYER_READY: 'Waiting for everyone to be ready',
  GAME_STARTING: 'Game starting...',
  FIRST_CARD_DISTRIBUTION: 'Dealing cards...',
  BIDDING: 'Bidding',
  BIDDING_COMPLETED: 'Bidding complete',
  TRUMP_SELECTION: 'Choosing trump',
  SECOND_CARD_DISTRIBUTION: 'Dealing remaining cards...',
  DOUBLING: 'Double or pass',
  GAME_PLAYING: 'Play',
  TRUMP_REVEAL: 'Trump revealed',
  TRICK_COMPLETED: 'Trick complete',
  ROUND_SCORING: 'Scoring round',
  GAME_COMPLETED: 'Game over',
};
export const phaseLabel = (p) => LABEL[p] || p || '';

const DOT = '\u00b7';
const TURN_PHASES = ['BIDDING', 'GAME_PLAYING', 'TRUMP_SELECTION', 'DOUBLING', 'SEVENTH_CARD_PICK', 'JOKER_PICK'];

/** "18s" plus a draining progress bar; turns red under 5s. Mounted only on my turn with a known deadline. */
export function TurnCountdown({ deadline }) {
  const { left, total } = useCountdown(deadline, true);
  if (left === null) return null;
  const frac = Math.max(0, Math.min(1, left / total));
  const tone = left <= 5 ? 'red' : ringTone(left, total);
  return (
    <span className={`turn-cd turn-cd--${tone} ${left <= 5 ? 'turn-cd--urgent' : ''}`} data-testid="turn-countdown" data-tone={tone} role="timer" aria-label={`${left} seconds left`}>
      <span className="turn-cd__secs" data-testid="turn-countdown-secs">{left}s</span>
      <span className="turn-cd__bar" aria-hidden="true"><span className="turn-cd__fill" style={{ width: `${frac * 100}%` }} /></span>
    </span>
  );
}

export default function GameStatus({ phase, turnPlayer, isMyTurn, trickNumber, deadline = null }) {
  const active = !!turnPlayer && TURN_PHASES.includes(phase);
  return (
    <div className={`game__status ${isMyTurn && active ? 'game__status--mine' : ''}`} data-testid="game-status">
      <span className="game__status-text">
        {phaseLabel(phase)}
        {trickNumber ? ` ${DOT} trick ${trickNumber}` : ''}
        {active ? (isMyTurn ? ` ${DOT} Your turn` : ` ${DOT} ${turnPlayer.username}'s turn`) : ''}
      </span>
      {isMyTurn && active && deadline && <TurnCountdown deadline={deadline} />}
    </div>
  );
}
