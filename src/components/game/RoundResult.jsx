import { useEffect, useState } from 'react';
import { useBodyLock } from '../../utils/useBodyLock';

const signed = (n) => (n > 0 ? `+${n}` : `${n ?? 0}`);

/** Between-rounds summary with a short auto-continue countdown. */
export default function RoundResult({ result, totalRounds = 6, seconds = 3, onDone }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (!result) return undefined;
    setLeft(seconds);
    const id = setInterval(() => setLeft((n) => n - 1), 1000);
    return () => clearInterval(id);
  }, [result, seconds]);
  useEffect(() => {
    if (result && left <= 0) onDone?.();
  }, [left, result, onDone]);
  useBodyLock(!!result);
  if (!result) return null;
  const d = result.gamePointsDelta || { A: 0, B: 0 };
  const m = result.matchScore || { A: 0, B: 0 };
  return (
    <div className="overlay" role="dialog" aria-label="Round result" data-testid="round-result">
      <div className="modal">
        <h3>Round {result.round} of {totalRounds}</h3>
        <p>
          Team {result.declarerTeam} bid <b>{result.bid}</b> and scored{' '}
          <b>{result.teamPoints?.[result.declarerTeam] ?? '-'}</b>:{' '}
          <b data-testid="round-outcome">{result.success ? 'Success' : 'Failed'}</b>
          {' '}<span className="badge" data-testid="round-multiplier">x{result.multiplier || 1}</span>
        </p>
        {result.hasTrumpPair && (
          <p data-testid="round-pair">
            Trump Pair ({result.pairOwnerTeam === result.declarerTeam ? 'bidding team' : 'defending team'}):
            {' '}original bid <b data-testid="round-original-bid">{result.originalBid}</b>,
            {' '}adjustment <b data-testid="round-adjustment">{signed(result.pairAdjustment)}</b>,
            {' '}adjusted bid <b data-testid="round-adjusted-bid">{result.adjustedBid}</b>
          </p>
        )}
        <table>
          <thead><tr><th>Team</th><th>Round</th><th>Total</th></tr></thead>
          <tbody>
            {['A', 'B'].map((t) => (
              <tr key={t}><td>{t}</td><td data-testid={`delta-${t}`}>{signed(d[t])}</td><td data-testid={`total-${t}`}>{m[t] ?? 0}</td></tr>
            ))}
          </tbody>
        </table>
        <button type="button" className="btn btn--primary btn--block" onClick={onDone}>
          Continue ({Math.max(0, left)}s)
        </button>
      </div>
    </div>
  );
}
