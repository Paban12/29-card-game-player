import { useEffect, useState } from 'react';
import BidHistory from './BidHistory';

/** Bid chooser. Only enabled on my turn; amounts at or below the current bid are disabled. */
export default function BiddingPanel({ bidding, players = [], isMyTurn, submitting, onBid, onPass }) {
  const { currentBid, minBid = 16, maxBid = 29, history = [] } = bidding || {};
  const lowest = Math.max(minBid, currentBid ? currentBid + 1 : minBid);
  const [amount, setAmount] = useState(lowest);
  useEffect(() => {
    setAmount((a) => (a < lowest ? lowest : a));
  }, [lowest]);
  const options = [];
  for (let n = minBid; n <= maxBid; n += 1) options.push(n);
  const canBid = isMyTurn && !submitting && amount >= lowest && amount <= maxBid;
  return (
    <div className="panel-sheet" data-testid="bidding-panel">
      <div className="row row--between">
        <b>Bidding</b>
        <span className="pill pill--gold">Current bid: {currentBid ?? 'none'}</span>
      </div>
      <div className="bid-grid">
        {options.map((n) => (
          <button key={n} type="button" className={amount === n ? 'on' : ''} disabled={!isMyTurn || n < lowest} onClick={() => setAmount(n)}>
            {n}
          </button>
        ))}
      </div>
      <div className="grid-2">
        <button type="button" className="btn btn--primary" disabled={!canBid} onClick={() => onBid(amount)}>
          Bid {amount}
        </button>
        <button type="button" className="btn btn--ghost" disabled={!isMyTurn || submitting} onClick={onPass}>
          Pass
        </button>
      </div>
      {!isMyTurn && <div className="muted" style={{ marginTop: 6 }}>Waiting for other players...</div>}
      <div style={{ marginTop: 8 }}>
        <BidHistory history={history} players={players} />
      </div>
    </div>
  );
}
