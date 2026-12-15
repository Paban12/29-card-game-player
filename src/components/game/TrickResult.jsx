import { useEffect, useState } from 'react';
import { cardPoints, positionOfSeat, teamOfSeat } from '../../utils/cards';
import { useReducedMotion } from '../../utils/useAnimations';
import PlayerAvatar from './PlayerAvatar';
import PlayingCard from './PlayingCard';
import { targetBid } from '../../utils/pair';

export const SWEEP_MS = 450;
/** The 4 played cards stay on the table this long before the points message appears. */
export const HOLD_MS = 5000;
/** The points message always gets at least this long on screen. */
export const MSG_MIN_MS = 1500;

/**
 * Trick-win message in the middle of the table. It stays for the whole server trick pause (`result.pauseMs`),
 * then the four cards sweep towards the winner (last SWEEP_MS of the pause) and `onDone` fires exactly when the
 * server lets the winner play. Reduced motion: no sweep, the card simply disappears.
 */
export default function TrickResult({ result, players = [], mySeat = 0, onDone, onPhase, duration = 1800, scores = null, contract = null }) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState('hold');
  const total = Math.max(0, Number.isFinite(result?.pauseMs) ? result.pauseMs : duration);
  const holdMs = Math.max(0, Math.min(HOLD_MS, total - MSG_MIN_MS));
  const sweepMs = reduced ? 0 : Math.min(SWEEP_MS, Math.round((total - holdMs) / 2));

  useEffect(() => {
    if (!result) return undefined;
    const timers = [];
    const go = (p) => { setPhase(p); if (onPhase) onPhase(p); };
    go(holdMs > 0 ? 'hold' : 'show');
    if (holdMs > 0) timers.push(setTimeout(() => go('show'), holdMs));
    if (sweepMs > 0) timers.push(setTimeout(() => go('sweep'), total - sweepMs));
    timers.push(setTimeout(() => onDone && onDone(), total));
    return () => timers.forEach(clearTimeout);
    // restart only for a new result object
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  if (!result || phase === 'hold') return null;
  const winner = players.find((p) => p.seat === result.winnerSeat);
  const name = winner?.username || `Seat ${result.winnerSeat + 1}`;
  const pts = result.points ?? (result.plays || []).reduce((n, p) => n + cardPoints(p.card), 0);
  const team = teamOfSeat(result.winnerSeat);
  const mine = teamOfSeat(mySeat) === team;
  const dir = positionOfSeat(result.winnerSeat, mySeat);
  const cls = ['trick-result', `trick-result--${team}`, mine ? 'trick-result--mine' : 'trick-result--theirs', phase === 'sweep' ? `trick-result--sweep trick-result--sweep-${dir}` : ''];
  const sc = (k) => Math.max(0, Number(scores?.[k]?.points) || 0);
  const bid = targetBid(contract);
  const bidTeam = contract?.teamId || null;
  const need = bid && bidTeam ? Math.max(0, bid - sc(bidTeam)) : null;
  const footer = bid && bidTeam
    ? (need > 0 ? `Team ${bidTeam} needs ${need} more point${need === 1 ? '' : 's'} to win the bid of ${bid}` : `Team ${bidTeam} made the bid of ${bid}`)
    : `${sc('A') + sc('B')} of 29 points taken`;
  return (
    <div className={cls.filter(Boolean).join(' ')} role="status" aria-live="polite" data-testid="trick-result" data-phase={phase} data-team={team} style={{ '--sweep-ms': `${sweepMs}ms` }}>
      <span className="trick-result__shine" aria-hidden="true" />
      <div className="trick-result__head">Trick Scoreboard</div>
      <div className="trick-result__won">{mine ? 'Your Team Won' : 'Other Team Won'}</div>
      <div className="trick-result__who">
        <PlayerAvatar player={winner || { username: name }} size={34} />
        <div>
          <div className="trick-result__title">{name} wins the trick</div>
          <div className="trick-result__pts">+{pts} pt{pts === 1 ? '' : 's'}</div>
        </div>
      </div>
      <div className="trick-result__cards" aria-label="Cards collected">
        {(result.plays || []).map((p) => (
          <span key={`${p.seat}-${p.card}`} className={`trick-result__card ${p.seat === result.winnerSeat ? 'trick-result__card--win' : ''}`}>
            <PlayingCard card={p.card} small display />
          </span>
        ))}
      </div>
      <div className="trick-result__foot">{footer}</div>
    </div>
  );
}