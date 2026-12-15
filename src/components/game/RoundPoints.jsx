/**
 * Premium bar with the card points each team has taken in the current round (out of 29),
 * the bid target for the declaring team, and tricks won. Uses only live server scores.
 */
export const ROUND_TOTAL = 29;
import { targetBid } from '../../utils/pair';

export default function RoundPoints({ scores, contract = null, myTeam = null, round = null }) {
  const pts = (t) => Math.max(0, Number(scores?.[t]?.points) || 0);
  const tricks = (t) => Number(scores?.[t]?.tricks) || 0;
  const a = pts('A');
  const b = pts('B');
  const pct = (n) => `${Math.min(100, (n / ROUND_TOTAL) * 100)}%`;
  const bid = targetBid(contract);
  const bidTeam = contract?.teamId || null;
  const need = bid && bidTeam ? Math.max(0, bid - pts(bidTeam)) : null;
  const made = bid && bidTeam ? pts(bidTeam) >= bid : false;
  const side = (t, n) => (
    <div className={`rpts__team rpts__team--${t} ${myTeam === t ? 'is-mine' : ''}`}>
      <span className="rpts__label">{myTeam === t ? 'Your team' : `Team ${t}`}</span>
      <b className="rpts__num" data-testid={`round-pts-${t}`}>{n}</b>
      <span className="rpts__sub">{tricks(t)} tricks</span>
    </div>
  );
  return (
    <div className="rpts" data-testid="round-points" aria-label={`Round points: Team A ${a}, Team B ${b}, of ${ROUND_TOTAL}`}>
      {side('A', a)}
      <div className="rpts__mid">
        <div className="rpts__title">{round ? `Round ${round} points` : 'Round points'}</div>
        <div className="rpts__bar" aria-hidden="true">
          <i className="rpts__fill rpts__fill--A" style={{ width: pct(a) }} />
          <i className="rpts__fill rpts__fill--B" style={{ width: pct(b) }} />
          {bid && bidTeam && (
            <i className={`rpts__target rpts__target--${bidTeam}`} style={{ [bidTeam === 'A' ? 'left' : 'right']: pct(bid) }} title={`Bid ${bid}`} />
          )}
        </div>
        <div className="rpts__meta">
          {bid && bidTeam ? (
            made ? <span className="rpts__made">Team {bidTeam} made the bid {bid}</span>
              : <span>Team {bidTeam} needs <b>{need}</b> more for {bid}</span>
          ) : <span>{a + b} of {ROUND_TOTAL} taken</span>}
        </div>
      </div>
      {side('B', b)}
    </div>
  );
}
