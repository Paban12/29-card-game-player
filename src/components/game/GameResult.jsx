const signed = (n) => (n > 0 ? `+${n}` : `${n ?? 0}`);

/** Final result: winner / draw, cumulative score and a per-round table. */
export default function GameResult({ result, myTeam, totalRounds = 6 }) {
  if (!result) return null;
  const winner = result.winnerTeam || result.winner || result.winningTeam;
  const draw = !!result.draw || (!winner && result.matchScore && result.matchScore.A === result.matchScore.B && (result.rounds || []).length > 0);
  const won = winner && winner === myTeam;
  const rounds = Array.isArray(result.rounds) ? result.rounds : [];
  const played = result.roundsPlayed ?? rounds.length;
  const ms = result.matchScore || { A: 0, B: 0 };
  const banner = draw ? 'Draw' : won ? 'You Won!' : winner ? 'You Lost' : 'Game Over';
  return (
    <div className="result card-panel" data-testid="game-result">
      <div className={`result__banner ${won ? 'result__banner--win' : 'result__banner--loss'}`} data-testid="result-banner">{banner}</div>
      {winner && !draw && <div className="muted">Team {winner} wins</div>}
      <div className="row" style={{ justifyContent: 'center', gap: 16 }} data-testid="final-score">
        <span>Team A (P1+P3): <b data-testid="final-A">{ms.A}</b></span>
        <span>Team B (P2+P4): <b data-testid="final-B">{ms.B}</b></span>
      </div>
      <p className="muted">{played} round{played === 1 ? '' : 's'} played</p>
      {rounds.length > 0 && (
        <table data-testid="rounds-table">
          <thead>
            <tr><th>Rd</th><th>Bid</th><th>Pts A/B</th><th>Result</th><th>x</th><th>A</th><th>B</th><th>Total</th></tr>
          </thead>
          <tbody>
            {rounds.map((r, i) => {
              const round = r.round ?? i + 1;
              const d = r.gamePointsDelta || { A: 0, B: 0 };
              const m = r.matchScore || {};
              const success = r.success ?? r.made;
              return (
                <tr key={round} data-testid={`round-row-${round}`}>
                  <td>{round}{round > totalRounds ? ' (tie-break)' : ''}</td>
                  <td>{r.declarerTeam ? `${r.declarerTeam} ${r.bid ?? r.contractAmount ?? ''}` : r.bid ?? r.contractAmount ?? '-'}</td>
                  <td>{r.teamPoints ? `${r.teamPoints.A}/${r.teamPoints.B}` : '-'}</td>
                  <td>{success === undefined ? '-' : success ? 'Made' : 'Failed'}</td>
                  <td>x{r.multiplier || 1}</td>
                  <td>{signed(d.A)}</td>
                  <td>{signed(d.B)}</td>
                  <td>{m.A !== undefined ? `${m.A} / ${m.B}` : '-'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {rounds.length === 0 && result.contract && (
        <p>Contract: {result.contract.teamId ? `Team ${result.contract.teamId} bid` : 'bid'} {result.contract.amount} {result.contractMade === undefined ? '' : result.contractMade ? '- made' : '- failed'}</p>
      )}
      {played > totalRounds && <p className="muted" data-testid="tiebreak-label">Tie-break extra round played</p>}
      {result.reward !== undefined && <p>Reward: {result.reward}</p>}
    </div>
  );
}
