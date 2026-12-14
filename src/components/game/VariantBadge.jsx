import JokerCard from './JokerCard';

const LABEL = { STANDARD: 'Standard', SEVENTH_CARD: '7th Card', JOKER: 'Joker' };

/** Variant badge (Standard / 7th Card / Joker) for the game header. */
export function VariantBadge({ rules }) {
  const variant = rules?.variant || 'STANDARD';
  return (
    <span className={`badge variant-badge variant-badge--${variant.toLowerCase()}`} data-testid="variant-badge" aria-label={`Rule variant: ${LABEL[variant] || variant}`}>
      {LABEL[variant] || variant}
    </span>
  );
}

/** Joker status chip: jokers in my hand, jokers already played this round, points and ranking rule. */
export function JokerStatusChip({ jokerStatus, rules }) {
  const st = jokerStatus || {};
  if (!st.enabled) return null;
  const played = st.played || [];
  const count = rules?.jokerCount ?? st.jokerCount ?? 1;
  return (
    <span className="joker-chip" data-testid="joker-chip" role="status"
      aria-label={`Jokers: ${st.inMyHand || 0} in your hand, ${played.length} of ${count} played`}>
      <span className="joker-chip__icon" aria-hidden="true"><JokerCard card="JK1" small disabled /></span>
      <span className="joker-chip__txt">{st.inMyHand || 0} mine - {played.length}/{count} played{(rules?.jokerPoints ?? st.jokerPoints) ? ` - ${rules?.jokerPoints ?? st.jokerPoints} pt` : ''}</span>
    </span>
  );
}
export default VariantBadge;
