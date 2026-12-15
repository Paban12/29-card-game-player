const TEAMS = ['A', 'B'];
const signed = (n) => (n > 0 ? `+${n}` : `${n}`);

/**
 * Race to the win target. Each team has a track of `target` black cells (left, points lost) and `target` red cells
 * (right, points won) around a centre mark. The net score fills cells from the centre: red when >= 0, black when < 0.
 * The match ends at +target for a team (or -target for the other team).
 */
export function RoundMeter({ matchScore = {}, redBlack = {}, target = 6, myTeam = null }) {
  const t = Math.max(1, Math.min(12, Number(target) || 6));
  return (
    <span className="round-meter" data-testid="round-meter" role="group" aria-label={`First to plus ${t}`}>
      {TEAMS.map((team) => {
        const net = Number(matchScore?.[team]) || 0;
        const rb = redBlack?.[team] || { red: 0, black: 0 };
        const fill = Math.min(t, Math.abs(net));
        return (
          <span key={team} className={`round-meter__row ${myTeam === team ? 'is-mine' : ''}`} data-testid={`meter-${team}`} title={`Team ${team}: ${rb.red} red, ${rb.black} black`}>
            <b className="round-meter__team">{team}</b>
            <span className="round-meter__track">
              {Array.from({ length: t * 2 }, (_, i) => {
                const side = i < t ? 'black' : 'red';
                const pos = i < t ? t - i : i - t + 1; // distance from the centre, 1..t
                const on = (net < 0 && side === 'black' && pos <= fill) || (net > 0 && side === 'red' && pos <= fill);
                return <i key={i} className={`round-meter__cell round-meter__cell--${side} ${on ? 'is-on' : ''}`} data-testid={on ? `meter-on-${side}` : undefined} />;
              })}
            </span>
            <b className={`round-meter__net ${net < 0 ? 'is-black' : 'is-red'}`} data-testid={`meter-net-${team}`}>{signed(net)}</b>
          </span>
        );
      })}
      <small className="round-meter__goal" data-testid="meter-goal">First to +{t}</small>
    </span>
  );
}

export default RoundMeter;
