import { SUIT_SYMBOL, isRed } from '../../utils/cards';
import { signedAdj } from '../../utils/pair';

/** Shown once a trump King & Queen pair is declared: owner team, suit, "Bid 20 -> 16" and the -4 / +4 chip. */
export default function PairBadge({ pair, myTeam = null }) {
  if (!pair?.hasTrumpPair) return null;
  const mine = myTeam && pair.pairOwnerTeam === myTeam;
  const adj = pair.pairAdjustment ?? 0;
  return (
    <div className={`pair-badge ${mine ? 'pair-badge--mine' : 'pair-badge--theirs'}`} data-testid="pair-badge" role="status" aria-label="Trump pair declared">
      <span className="pair-badge__title">Trump Pair</span>
      <span className="pair-badge__owner" data-testid="pair-owner">{mine ? 'Your team' : 'Other team'}</span>
      {pair.trumpSuit && (
        <span className={`pair-badge__suit ${isRed(pair.trumpSuit) ? 'is-red' : ''}`} data-testid="pair-suit">{SUIT_SYMBOL[pair.trumpSuit] || pair.trumpSuit}</span>
      )}
      <span className="pair-badge__bid" data-testid="pair-bid">Bid <b>{pair.originalBid}</b> {'->'} <b>{pair.adjustedBid}</b></span>
      <span className={`pair-badge__chip ${adj < 0 ? 'is-down' : adj > 0 ? 'is-up' : ''}`} data-testid="pair-chip">{signedAdj(adj)}</span>
    </div>
  );
}
