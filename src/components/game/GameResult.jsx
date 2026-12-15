import { targetBid, signedAdj } from '../../utils/pair';

const signed = (n) => (n > 0 ? `+${n}` : `${n ?? 0}`);
const tone = (n) => (n > 0 ? 'is-pos' : n < 0 ? 'is-neg' : '');

/** Gold laurel branch drawn in code (no image files). Mirrored with the `flip` prop. */
function Laurel({ flip = false }) {
  const leaves = [0, 1, 2, 3, 4, 5];
  return (
    <svg className={`gr-laurel ${flip ? 'gr-laurel--flip' : ''}`} viewBox="0 0 40 70" aria-hidden="true">
      <defs>
        <linearGradient id={`grLaurel${flip ? 'B' : 'A'}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f9de8c" />
          <stop offset="0.6" stopColor="#e5b94a" />
          <stop offset="1" stopColor="#b88420" />
        </linearGradient>
      </defs>
      <path d="M30 66 C12 52 8 26 22 4" fill="none" stroke={`url(#grLaurel${flip ? 'B' : 'A'})`} strokeWidth="2" strokeLinecap="round" />
      {leaves.map((i) => (
        <ellipse key={i} cx={11 + (i % 2) * 11} cy={58 - i * 10} rx="3.4" ry="7" transform={`rotate(${(i % 2 ? 38 : -38) - i * 3} ${11 + (i % 2) * 11} ${58 - i * 10})`} fill={`url(#grLaurel${flip ? 'B' : 'A'})`} />
      ))}
    </svg>
  );
}

function Trophy({ small = false }) {
  return (
    <svg className={`gr-trophy ${small ? 'gr-trophy--sm' : ''}`} viewBox="0 0 48 52" aria-hidden="true">
      <defs>
        <linearGradient id={`grTrophy${small ? 'S' : 'L'}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbe59a" />
          <stop offset="0.55" stopColor="#e5b94a" />
          <stop offset="1" stopColor="#b07d1c" />
        </linearGradient>
      </defs>
      <g fill={`url(#grTrophy${small ? 'S' : 'L'})`}>
        <path d="M12 4h24v14c0 8-5 14-12 14S12 26 12 18z" />
        <path d="M12 8H4c0 9 3 14 9 15l1-4c-3-1-5-4-5-8h3zM36 8h8c0 9-3 14-9 15l-1-4c3-1 5-4 5-8h-3z" opacity="0.9" />
        <rect x="21" y="31" width="6" height="8" />
        <path d="M14 40h20l3 8H11z" />
      </g>
    </svg>
  );
}

function Ribbon({ kind, children }) {
  return (
    <div className={`gr-ribbon gr-ribbon--${kind}`} data-testid="result-ribbon">
      <Laurel />
      <div className="gr-ribbon__title">{children}</div>
      <Laurel flip />
    </div>
  );
}

function TeamBox({ team, label, score, mine, win }) {
  return (
    <div className={`gr-team gr-team--${team} ${win ? 'is-win' : ''}`} data-testid={`team-box-${team}`}>
      <div className="gr-team__name">
        <span className="gr-team__ico" aria-hidden="true">{team === 'A' ? '\u2660' : '\u2665'}</span>
        <span>
          <b>Team {team}</b>
          <small>{label}</small>
        </span>
      </div>
      <b className="gr-team__score" data-testid={`final-${team}`}>{score}</b>
      {mine && <i className="gr-team__you">You</i>}
    </div>
  );
}

/** Final result: ribbon title, team score boxes and a compact per-round table that fits one phone screen. */
export default function GameResult({ result, myTeam, totalRounds = 6 }) {
  if (!result) return null;
  const winner = result.winnerTeam || result.winner || result.winningTeam;
  const draw = !!result.draw || (!winner && result.matchScore && result.matchScore.A === result.matchScore.B && (result.rounds || []).length > 0);
  const won = !!winner && winner === myTeam;
  const rounds = Array.isArray(result.rounds) ? result.rounds : [];
  const played = result.roundsPlayed ?? rounds.length;
  const ms = result.matchScore || { A: 0, B: 0 };
  const banner = draw ? 'Draw' : won ? 'You Win!' : winner ? 'You Lost' : 'Game Over';
  const kind = draw || !winner ? 'draw' : won ? 'win' : 'loss';
  let run = 0;
  return (
    <div className={`gr gr--${kind}`} data-testid="game-result">
      <Ribbon kind={kind}><span data-testid="result-banner">{banner}</span></Ribbon>
      {winner && !draw && (
        <div className="gr-sub"><Trophy small /> <span>Team {winner} Wins</span></div>
      )}
      <div className="gr-teams" data-testid="final-score">
        <TeamBox team="A" label="(P1 + P3)" score={ms.A} mine={myTeam === 'A'} win={winner === 'A'} />
        <Trophy />
        <TeamBox team="B" label="(P2 + P4)" score={ms.B} mine={myTeam === 'B'} win={winner === 'B'} />
      </div>
      <div className="gr-played"><span>{played} Round{played === 1 ? '' : 's'} Played</span></div>
      {rounds.length > 0 && (
        <div className="gr-table" data-testid="rounds-table" role="table" aria-label="Round results">
          <div className="gr-row gr-row--head" role="row">
            <span>Rd</span><span>Bid<small>(Team)</small></span><span>Pts<small>A/B</small></span><span>Result</span><span>x</span><span>A</span><span>B</span><span>Tot</span>
          </div>
          <div className="gr-table__body">
            {rounds.map((r, i) => {
              const round = r.round ?? i + 1;
              const d = r.gamePointsDelta || { A: 0, B: 0 };
              const m = r.matchScore;
              run = m && m.A !== undefined ? (m.A ?? 0) + (m.B ?? 0) : run + (d.A || 0) + (d.B || 0);
              const success = r.success ?? r.made;
              const bidNum = r.hasTrumpPair ? (targetBid({ adjustedBid: r.adjustedBid, amount: r.bid }) ?? r.bid) : (r.bid ?? r.contractAmount);
              return (
                <div className="gr-row" role="row" key={round} data-testid={`round-row-${round}`}>
                  <span><i className="gr-rd">{round}</i>{round > totalRounds ? <small className="gr-tb">(tie-break)</small> : null}</span>
                  <span className={`gr-bid ${r.declarerTeam ? `gr-bid--${r.declarerTeam}` : ''}`}>
                    {r.declarerTeam && <b>{r.declarerTeam}</b>}
                    <em>{bidNum ?? '-'}</em>
                    {r.hasTrumpPair && (
                      <u className="gr-pair" data-testid={`round-pair-${round}`} title={`Trump pair: bid ${r.originalBid} to ${r.adjustedBid} (${signedAdj(r.pairAdjustment)})`}>{signedAdj(r.pairAdjustment)}</u>
                    )}
                  </span>
                  <span>{r.teamPoints ? `${r.teamPoints.A}/${r.teamPoints.B}` : '-'}</span>
                  <span>
                    {success === undefined ? '-' : (
                      <i className={`gr-pill ${success ? 'is-made' : 'is-failed'}`}>
                        <svg viewBox="0 0 10 10" aria-hidden="true"><path d={success ? 'M1.5 5.5l2.3 2.3L8.5 2.5' : 'M2 2l6 6M8 2l-6 6'} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        {success ? 'Made' : 'Failed'}
                      </i>
                    )}
                  </span>
                  <span>x{r.multiplier || 1}</span>
                  <span className={tone(d.A)}>{signed(d.A)}</span>
                  <span className={tone(d.B)}>{signed(d.B)}</span>
                  <span className={`gr-tot ${tone(run)}`}>{run}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {rounds.length === 0 && result.contract && (
        <p className="gr-note">Contract: {result.contract.teamId ? `Team ${result.contract.teamId} bid` : 'bid'} {result.contract.amount} {result.contractMade === undefined ? '' : result.contractMade ? '- made' : '- failed'}</p>
      )}
      {played > totalRounds && <p className="gr-note" data-testid="tiebreak-label">Tie-break extra round played</p>}
      {result.reward !== undefined && <p className="gr-note">Reward: {result.reward}</p>}
    </div>
  );
}
