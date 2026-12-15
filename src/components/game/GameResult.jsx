import { targetBid, signedAdj } from '../../utils/pair';

const signed = (n) => (n > 0 ? `+${n}` : `${n ?? 0}`);
const tone = (n) => (n > 0 ? 'is-pos' : n < 0 ? 'is-neg' : '');

/** Shared gold gradients (all art below is drawn in code, no image files). */
function GoldDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="grGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbe08a" />
          <stop offset="0.5" stopColor="#e8b93c" />
          <stop offset="1" stopColor="#a97514" />
        </linearGradient>
        <linearGradient id="grGoldSide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a97514" />
          <stop offset="0.5" stopColor="#f3cd62" />
          <stop offset="1" stopColor="#a97514" />
        </linearGradient>
        <linearGradient id="grRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d23a3a" />
          <stop offset="1" stopColor="#7d1218" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Gold laurel branch. Mirrored with the `flip` prop. */
function Laurel({ flip = false }) {
  const leaves = [0, 1, 2, 3, 4, 5, 6];
  return (
    <svg className={`gr-laurel ${flip ? 'gr-laurel--flip' : ''}`} viewBox="0 0 40 80" aria-hidden="true">
      <path d="M32 76 C10 60 6 30 24 4" fill="none" stroke="url(#grGold)" strokeWidth="2" strokeLinecap="round" />
      {leaves.map((i) => {
        const cx = 9 + (i % 2) * 12 + i * 0.8;
        const cy = 68 - i * 10;
        return <ellipse key={i} cx={cx} cy={cy} rx="3.6" ry="8" transform={`rotate(${(i % 2 ? 40 : -36) + i * 2} ${cx} ${cy})`} fill="url(#grGold)" />;
      })}
    </svg>
  );
}

function Crown() {
  return (
    <svg className="gr-crown" viewBox="0 0 120 70" aria-hidden="true">
      <path d="M12 58 L6 16 L32 36 L46 6 L60 32 L74 6 L88 36 L114 16 L108 58 Z" fill="url(#grGold)" stroke="#8c6414" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="10" y="56" width="100" height="10" rx="4" fill="url(#grGoldSide)" stroke="#8c6414" strokeWidth="1.5" />
      <circle cx="60" cy="42" r="6" fill="#d62f3a" stroke="#7d1218" strokeWidth="1.5" />
      {[6, 46, 74, 114].map((x, i) => <circle key={x} cx={x} cy={i % 3 === 0 ? 16 : 6} r="3.2" fill="url(#grGold)" stroke="#8c6414" />)}
    </svg>
  );
}

function Trophy({ small = false }) {
  return (
    <svg className={`gr-trophy ${small ? 'gr-trophy--sm' : ''}`} viewBox="0 0 64 70" aria-hidden="true">
      <g fill="url(#grGold)" stroke="#8c6414" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M18 6h28v20c0 11-6 19-14 19S18 37 18 26z" />
        <path d="M18 10H6c0 12 4 19 13 21l1.5-5c-5-1.5-7-6-7-11h4.5zM46 10h12c0 12-4 19-13 21l-1.5-5c5-1.5 7-6 7-11H46z" />
        <rect x="28" y="44" width="8" height="11" />
        <path d="M18 56h28l4 10H14z" />
      </g>
      <path d="M32 14l3.2 6.6 7.2 1-5.2 5 1.3 7.2-6.5-3.5-6.5 3.5 1.3-7.2-5.2-5 7.2-1z" fill="#fbe9a8" opacity="0.85" />
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg className="gr-people" viewBox="0 0 40 28" aria-hidden="true" fill="url(#grGold)">
      <circle cx="20" cy="8" r="6" /><path d="M8 26c0-7 5-11 12-11s12 4 12 11z" />
      <circle cx="6" cy="11" r="4" /><path d="M0 24c0-5 3-8 7-8 1 0 2 0 3 .5-3 2-4 4.500-4 7.500z" />
      <circle cx="34" cy="11" r="4" /><path d="M40 24c0-5-3-8-7-8-1 0-2 0-3 .5 3 2 4 4.500 4 7.500z" />
    </svg>
  );
}

/** Falling gold and red confetti pieces (win only). */
const CONFETTI = Array.from({ length: 16 }, (_, i) => ({ x: (i * 37 + 8) % 96, d: (i % 8) * 0.35, r: (i * 53) % 180, c: i % 3 === 2 ? 'url(#grRed)' : 'url(#grGold)' }));
function ConfettiPieces() {
  return (
    <div className="gr-confetti" aria-hidden="true" data-testid="result-confetti">
      {CONFETTI.map((p, i) => (
        <svg key={i} viewBox="0 0 8 14" style={{ left: `${p.x}%`, animationDelay: `${p.d}s`, '--rot': `${p.r}deg` }}>
          <rect width="8" height="14" rx="1.5" fill={p.c} />
        </svg>
      ))}
    </div>
  );
}

function Ribbon({ kind, children, sub }) {
  return (
    <div className={`gr-ribbon gr-ribbon--${kind}`} data-testid="result-ribbon">
      <Laurel />
      <div className="gr-ribbon__title">{children}</div>
      <Laurel flip />
      {sub}
    </div>
  );
}

function TeamBox({ team, label, score, mine, win, rb }) {
  return (
    <div className={`gr-team gr-team--${team} ${win ? 'is-win' : ''}`} data-testid={`team-box-${team}`}>
      <div className="gr-team__name">
        <PeopleIcon />
        <span>
          <b>Team {team}</b>
          <small>{label}</small>
        </span>
      </div>
      <b className="gr-team__score" data-testid={`final-${team}`}>{score}</b>
      {rb && <small className="gr-team__rb" data-testid={`redblack-${team}`}><span className="rb-red">Red {rb.red}</span> <span className="rb-black">Black {rb.black}</span></small>}
      {mine && <i className="gr-team__you">You</i>}
    </div>
  );
}

/** Final result: crown / ribbon title, team score boxes and a compact per-round table that fits one phone screen. */
export default function GameResult({ result, myTeam }) {
  if (!result) return null;
  const winner = result.winnerTeam || result.winner || result.winningTeam;
  const draw = !!result.draw || (!winner && result.matchScore && result.matchScore.A === result.matchScore.B && (result.rounds || []).length > 0);
  const won = !!winner && winner === myTeam;
  const rounds = Array.isArray(result.rounds) ? result.rounds : [];
  const played = result.roundsPlayed ?? rounds.length;
  const ms = result.matchScore || { A: 0, B: 0 };
  const banner = draw ? 'Draw' : won ? 'You Win!' : winner ? 'You Lost' : 'Game Over';
  const kind = draw || !winner ? 'draw' : won ? 'win' : 'loss';
  const winsLine = winner && !draw ? <div className="gr-sub"><Trophy small /> <span>Team {winner} Wins</span></div> : null;
  let run = 0;
  return (
    <div className={`gr gr--${kind}`} data-testid="game-result">
      <GoldDefs />
      {kind === 'win' && <ConfettiPieces />}
      {kind === 'win' ? (
        <div className="gr-hero" data-testid="result-ribbon">
          <Crown />
          <div className="gr-hero__line">
            <Laurel />
            <h2 className="gr-hero__title" data-testid="result-banner">{banner}</h2>
            <Laurel flip />
          </div>
          <div className="gr-hero__ribbon">{winsLine}</div>
        </div>
      ) : (
        <>
          <div className="gr-rays" aria-hidden="true" />
          <Ribbon kind={kind}><span data-testid="result-banner">{banner}</span></Ribbon>
          {winsLine}
        </>
      )}
      <div className="gr-teams" data-testid="final-score">
        <TeamBox team="A" label="(P1 + P3)" score={ms.A} mine={myTeam === 'A'} win={winner === 'A'} rb={result.redBlack?.A} />
        <div className="gr-teams__cup"><Laurel /><Trophy /><Laurel flip /></div>
        <TeamBox team="B" label="(P2 + P4)" score={ms.B} mine={myTeam === 'B'} win={winner === 'B'} rb={result.redBlack?.B} />
      </div>
      <div className="gr-played"><span>{played} Round{played === 1 ? '' : 's'} Played</span>{result.winTarget ? <span data-testid="win-target"> &middot; First to +{result.winTarget}</span> : null}</div>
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
                <div className={`gr-row ${success === false ? 'is-fail' : ''}`} role="row" key={round} data-testid={`round-row-${round}`}>
                  <span><i className="gr-rd">{round}</i></span>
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
      {result.reward !== undefined && <p className="gr-note">Reward: {result.reward}</p>}
    </div>
  );
}
