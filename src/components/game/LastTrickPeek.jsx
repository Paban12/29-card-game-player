import { useState } from 'react';
import PlayingCard from './PlayingCard';

/** Small "last trick" button that opens a peek of the previous trick and who won it. */
export default function LastTrickPeek({ lastTrick, players = [] }) {
  const [open, setOpen] = useState(false);
  if (!lastTrick || !(lastTrick.plays || []).length) return null;
  const nameOf = (seat) => players.find((p) => p.seat === seat)?.username || `P${seat + 1}`;
  return (
    <div className="last-trick" data-testid="last-trick">
      <button type="button" className="last-trick__btn" aria-expanded={open} aria-label="Last trick" onClick={() => setOpen((o) => !o)}>
        Last trick
      </button>
      {open && (
        <div className="last-trick__pop" role="dialog" aria-label="Last trick">
          <div className="last-trick__cards">
            {lastTrick.plays.map((p) => (
              <div key={`${p.seat}-${p.card}`} className={`last-trick__play ${lastTrick.winnerSeat === p.seat ? 'last-trick__play--win' : ''}`}>
                <PlayingCard card={p.card} small />
                <span>{nameOf(p.seat)}</span>
              </div>
            ))}
          </div>
          {lastTrick.winnerSeat !== undefined && lastTrick.winnerSeat !== null && <div className="muted">Won by {nameOf(lastTrick.winnerSeat)}</div>}
        </div>
      )}
    </div>
  );
}
