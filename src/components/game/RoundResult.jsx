import { useEffect, useState } from 'react';
import { useBodyLock } from '../../utils/useBodyLock';

const signed = (n) => (n > 0 ? `+${n}` : `${n ?? 0}`);

/**
 * Round result. It stays up for the server's event pause (`holdUntil`, epoch ms) so every player sees it for the same time,
 * then closes by itself. Without a pause it counts down `seconds`. When the match is over it also names the winner.
 */
export default function RoundResult({ result, holdUntil = null, seconds = 3, matchOver = false, winnerTeam = null, myTeam = null, winTarget = 6, onDone }) {
  const secondsLeft = () => (holdUntil ? Math.max(0, Math.ceil((holdUntil - Date.now()) / 1000)) : seconds);
  const [left, setLeft] = useState(secondsLeft);
  useEffect(() => {
    if (!result) return undefined;
    setLeft(secondsLeft());
    const id = setInterval(() => setLeft(secondsLeft()), 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, seconds, holdUntil]);
  const ended = left <= 0 && (holdUntil ? Date.now() >= holdUntil : true);
  useEffect(() => {
    if (result && ended) onDone?.();
  }, [ended, result, onDone]);
  useBodyLock(!!result);
  if (!result) return null;
  const d = result.gamePointsDelta || { A: 0, B: 0 };
  const m = result.matchScore || { A: 0, B: 0 };
  const rb = result.redBlack || null;
  return (
    <div className="overlay" role="dialog" aria-label="Round result" data-testid="round-result">
      <div className="modal">
        <h3>Round {result.round}</h3>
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
          <thead><tr><th>Team</th><th>Round</th><th>Total</th>{rb && <th>Red / Black</th>}</tr></thead>
          <tbody>
            {['A', 'B'].map((t) => (
              <tr key={t}>
                <td>{t}</td><td data-testid={`delta-${t}`}>{signed(d[t])}</td><td data-testid={`total-${t}`}>{m[t] ?? 0}</td>
                {rb && <td data-testid={`redblack-${t}`}><span className="rb-red">{rb[t]?.red ?? 0}</span> / <span className="rb-black">{rb[t]?.black ?? 0}</span></td>}
              </tr>
            ))}
          </tbody>
        </table>
        {matchOver ? (
          <p className="round-result__win" data-testid="match-over">
            {winnerTeam ? <>Team <b>{winnerTeam}</b> {winnerTeam === myTeam ? '(your team) ' : ''}wins the match (first to +{winTarget})</> : 'Match over'}
          </p>
        ) : (
          <p className="round-result__goal" data-testid="match-goal">First to +{winTarget} wins</p>
        )}
        <button type="button" className="btn btn--primary btn--block" onClick={onDone}>
          {matchOver ? 'Final result' : 'Continue'} ({Math.max(0, left)}s)
        </button>
      </div>
    </div>
  );
}
