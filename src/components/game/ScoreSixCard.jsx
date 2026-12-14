import { SUIT_SYMBOL, TEAM_LABEL } from '../../utils/cards';

/** "+3", "-2", "0": signed cumulative game points. */
export const formatScore = (n) => (n > 0 ? `+${n}` : n < 0 ? `-${Math.abs(n)}` : '0');

const PIPS = [0, 1, 2, 3, 4, 5];

/**
 * Traditional 29 score keeping: the team's match score is a playing-card SIX.
 * Score >= 0 => RED six (hearts / diamonds), score < 0 => BLACK six (spades / clubs).
 */
export default function ScoreSixCard({ team = 'A', score = 0, isMine = false, label }) {
  const n = Number.isFinite(Number(score)) ? Number(score) : 0;
  const red = n >= 0;
  const suit = red ? (team === 'B' ? 'D' : 'H') : team === 'B' ? 'C' : 'S';
  const symbol = SUIT_SYMBOL[suit];
  const text = formatScore(n);
  const teamLabel = label || TEAM_LABEL[team] || `Team ${team}`;
  const color = red ? 'red' : 'black';
  // Show |score| pips (max 6); the rest are covered by card back.
  const shown = Math.min(6, Math.abs(n));
  return (
    <div
      className={`six six--${color} ${isMine ? 'six--mine' : ''}`}
      data-testid={`score-six-${team}`}
      data-color={color}
      data-suit={suit}
      role="group"
      aria-label={`${teamLabel} match score ${text}${isMine ? ', your team' : ''}`}
    >
      <span className="six__card" aria-hidden="true">
        <span className="six__corner">6<span>{symbol}</span></span>
        <span className="six__pips">
          {PIPS.map((i) => (
            i < shown
              ? <span key={i} className={`six__pip ${i > 2 ? 'six__pip--flip' : ''}`} data-testid="six-pip-shown">{symbol}</span>
              : <span key={i} className="six__pip six__pip--hidden" data-testid="six-pip-hidden" />
          ))}
        </span>
      </span>
      <span className="six__info">
        <b className="six__num" data-testid={`match-${team}`}>{text}</b>
        <span className="six__team">{teamLabel}</span>
        {isMine && <span className="six__me" data-testid={`my-team-${team}`}>My team</span>}
      </span>
    </div>
  );
}
