import { useState } from 'react';
import ScoreSixCard from './ScoreSixCard';

const LABELS = { A: 'Team A P1+P3', B: 'Team B P2+P4' };

/** Round badge plus each team's cumulative match score as a SIX card (red >= 0, black < 0) and round points. */
export default function TeamScoreboard({ scores, matchScore, myTeam, round, totalRounds = 6, multiplier = 1, defaultCollapsed = false, showRound = true, centre = null }) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const teams = ['A', 'B'];
  const team = (t) => (
    <div key={t} className={`scoreboard__team ${myTeam === t ? 'scoreboard__team--mine' : ''}`}>
      <ScoreSixCard team={t} score={matchScore?.[t] ?? 0} isMine={myTeam === t} label={LABELS[t]} />
      <span className="scoreboard__detail">
        Round pts <b data-testid={`score-${t}`}>{scores?.[t]?.points ?? 0}</b>
        {' / '}{scores?.[t]?.tricks ?? 0} tricks
      </span>
    </div>
  );
  if (centre) {
    return (
      <div className="scoreboard scoreboard--strip" data-testid="scoreboard">
        {team('A')}
        {centre}
        {team('B')}
      </div>
    );
  }
  return (
    <div className={`scoreboard ${collapsed ? 'scoreboard--collapsed' : ''}`} data-testid="scoreboard">
      {showRound && round !== undefined && round !== null && (
        <div className="scoreboard__team" data-testid="round-badge">
          Round {round} of {totalRounds}
          <span className={`badge badge--mult mult-${multiplier}`} data-testid="multiplier-badge">x{multiplier}</span>
        </div>
      )}
      {teams.map(team)}
      <button type="button" className="scoreboard__toggle" aria-expanded={!collapsed} aria-label={collapsed ? 'Expand scoreboard' : 'Collapse scoreboard'} onClick={() => setCollapsed((c) => !c)}>
        {collapsed ? '+' : '-'}
      </button>
    </div>
  );
}
