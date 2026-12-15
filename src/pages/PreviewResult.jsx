import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import GameResult from '../components/game/GameResult';
import ResultFrame from '../components/game/ResultFrame';

/** Dev-only sample data (fake on purpose). Routes: /preview/result, /preview/result/win, /preview/result/lose. */
// [round, declarer, bid, ptsA, ptsB, made, multiplier, [dA, dB], totals]
const WIN = [
  [1, 'A', 17, 20, 9, true, 1, [1, 0]], [2, 'A', 20, 26, 3, true, 1, [1, 0]], [3, 'B', 20, 7, 22, false, 1, [1, 0]],
  [4, 'B', 17, 14, 15, true, 1, [1, 0]], [5, 'A', 19, 13, 16, true, 2, [2, 0]], [6, 'A', 16, 11, 18, true, 1, [1, 0]],
];
const LOSE = [
  [1, 'A', 17, 20, 9, true, 1, [1, 0]], [2, 'A', 20, 26, 3, true, 1, [1, 0]], [3, 'B', 20, 7, 22, true, 1, [0, 1]],
  [4, 'B', 17, 14, 15, false, 1, [0, -1]], [5, 'A', 19, 13, 16, false, 2, [-2, 0]], [6, 'B', 16, 11, 18, true, 1, [0, 1]],
];
const TOT = { win: [1, 2, 2, 3, 5, 6], lose: [1, 2, 2, 2, 0, 0] };

export function sampleResult(variant, count = 6) {
  const win = variant === 'win';
  const rows = win ? WIN : LOSE;
  let tot = 0;
  const rounds = Array.from({ length: count }, (_, i) => {
    const [, team, bid, pa, pb, ok, x, d] = rows[i % rows.length];
    tot = i < 6 ? TOT[variant][i] : tot + d[0] + d[1];
    return { round: i + 1, declarerTeam: team, bid, teamPoints: { A: pa, B: pb }, success: ok, multiplier: x, gamePointsDelta: { A: d[0], B: d[1] }, matchScore: { A: tot, B: 0 } };
  });
  return { winnerTeam: win ? 'A' : 'B', myTeam: 'A', matchScore: win ? { A: 1, B: 0 } : { A: 0, B: 1 }, rounds, roundsPlayed: count };
}
export default function PreviewResult() {
  const { variant } = useParams();
  const navigate = useNavigate();
  const [rounds, setRounds] = useState(6);
  const v = variant === 'lose' ? 'lose' : 'win';
  const result = sampleResult(v, rounds);
  return (
    <ResultFrame won={v === 'win'}>
      <div className="gr-preview" data-testid="preview-controls">
        {['win', 'lose'].map((k) => (
          <button key={k} type="button" className={v === k ? 'is-on' : ''} onClick={() => navigate(`/preview/result/${k}`)}>{k === 'win' ? 'Win' : 'Lose'}</button>
        ))}
        <span>|</span>
        {[6, 9, 12].map((n) => (
          <button key={n} type="button" className={rounds === n ? 'is-on' : ''} onClick={() => setRounds(n)}>{n}</button>
        ))}
      </div>
      <GameResult result={result} myTeam="A" />
      <div className="gr-actions">
        <button type="button" className="gr-btn gr-btn--gold">Play Again</button>
        <Link to="/" className="gr-btn gr-btn--dark">Home</Link>
      </div>
    </ResultFrame>
  );
}

