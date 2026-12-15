import { useEffect, useState } from 'react';

/** The active server hold (null once it has passed); re-renders when it expires. */
export function useActiveHold(hold) {
  const [, tick] = useState(0);
  useEffect(() => {
    if (!hold) return undefined;
    const ms = hold.until - Date.now();
    if (ms <= 0) return undefined;
    const id = setTimeout(() => tick((n) => n + 1), ms + 20);
    return () => clearTimeout(id);
  }, [hold]);
  return hold && hold.until > Date.now() ? hold : null;
}

const nameOf = (players, seat) => (players || []).find((p) => p.seat === seat)?.username || `Player ${Number.isInteger(seat) ? seat + 1 : ''}`.trim();

/** Banner text for an announcement hold; null for kinds that have their own panel (round / match result, trump reveal). */
export function holdMessage(hold, { players = [], myTeam = null, pair = null } = {}) {
  if (!hold) return null;
  const info = hold.info || {};
  switch (hold.kind) {
    case 'BID_WON':
      return { title: 'Bid won', text: `${nameOf(players, info.seat)} won the bid at ${info.amount}` };
    case 'DOUBLE':
      return info.state === 'REDOUBLED'
        ? { title: `Redouble x${info.multiplier || 4}`, text: `${nameOf(players, info.by)} redoubled the stakes` }
        : { title: `Double x${info.multiplier || 2}`, text: `${nameOf(players, info.by)} doubled the stakes` };
    case 'PAIR': {
      const who = info.pairOwnerTeam ? (info.pairOwnerTeam === myTeam ? 'Your team' : 'The other team') : 'A team';
      const bid = pair && pair.originalBid !== undefined ? `: bid ${pair.originalBid} -> ${pair.adjustedBid}` : '';
      return { title: 'Trump Pair', text: `${who} declared the trump pair${bid}` };
    }
    default:
      return null;
  }
}

/**
 * Announcement shown for the whole server pause. The overlay also blocks taps, because the server accepts no action
 * until the pause ends. The bar drains over the pause so the player sees how long it lasts.
 */
export default function EventBanner({ hold, players, myTeam, pair }) {
  const msg = holdMessage(hold, { players, myTeam, pair });
  if (!msg) return null;
  const ms = Math.max(0, hold.until - Date.now());
  return (
    <div className="hold-shield" data-testid="event-hold" data-kind={hold.kind} role="status" aria-live="polite">
      <div className="hold-banner">
        <b className="hold-banner__title">{msg.title}</b>
        <span className="hold-banner__text" data-testid="event-hold-text">{msg.text}</span>
        <i className="hold-banner__bar" style={{ animationDuration: `${ms}ms` }} />
      </div>
    </div>
  );
}
