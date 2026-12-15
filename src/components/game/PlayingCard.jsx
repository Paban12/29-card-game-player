import { SUIT_SYMBOL, SUIT_NAME, isRed, parseCard, isJokerCard } from '../../utils/cards';
import { backRarity, backVars, faceStyle, suitVars } from '../../utils/cosmetics';
import JokerCard from './JokerCard';

const COURT = {
  K: <><path d="M12 26l4-14 8 8 6-12 6 12 8-8 4 14z" className="court-gold" /><path d="M30 2v6M27 5h6" /><ellipse cx="30" cy="40" rx="10" ry="12" fill="none" /><path d="M22 46q8 14 16 0M24 38h4M32 38h4" fill="none" /><path d="M6 78c0-14 10-20 24-20s24 6 24 20z" className="court-body" /></>,
  Q: <><path d="M14 26l3-12 7 7 6-11 6 11 7-7 3 12z" className="court-gold" /><circle cx="30" cy="9" r="2.4" className="court-gold" /><ellipse cx="30" cy="40" rx="9" ry="12" fill="none" /><path d="M20 34q-6 14-2 30M40 34q6 14 2 30M25 40h3M32 40h3M26 48q4 3 8 0" fill="none" /><path d="M8 78c0-12 9-18 22-18s22 6 22 18z" className="court-body" /></>,
  J: <><path d="M14 24q16-20 32 0z" className="court-gold" /><path d="M42 20q10-12 14-4q-6 0-8 8" fill="none" /><ellipse cx="30" cy="40" rx="9" ry="11" fill="none" /><path d="M25 38h3M32 38h3M26 46q4 3 8 0" fill="none" /><path d="M8 78l6-18h32l6 18z" className="court-body" /><path d="M22 60l8 8 8-8" fill="none" className="court-line" /></>,
  A: <><path d="M10 54Q4 30 18 14M50 54Q56 30 42 14" fill="none" /><path d="M12 44q4 4 8 2M48 44q-4 4-8 2M10 34q5 2 8-2M50 34q-5 2-8-2M14 24q5 0 6-4M46 24q-5 0-6-4" fill="none" /><circle cx="30" cy="40" r="22" fill="none" className="court-line" /></>,
};
/** Court art for J, Q, K and A: inline SVG that follows the card ink colour. It stays hidden until a court-art face design is equipped (design.scss). */
function CourtArt({ rank }) {
  const art = COURT[rank];
  if (!art) return null;
  return <svg className="pcard__court" viewBox="0 0 60 80" aria-hidden="true" focusable="false" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{art}</svg>;
}
/**
 * A single card. Face-down renders a back; face-up renders rank + CSS suit symbols.
 * Cosmetics come from CSS variables on the document root (equipped items). The optional props override them
 * per card: `back` (card back key, e.g. an opponent's), `face` (face design key) and `suits` (suit colour scheme key).
 */
export default function PlayingCard({ card, faceDown = false, legal = false, disabled = false, selected = false, small = false, onClick, enter = false, back, face, suits, dealFrom, display = false }) {
  const cls = ['pcard'];
  if (small) cls.push('pcard--small');
  if (enter) cls.push('pcard--enter');
  const overrides = { ...(back ? backVars(back) : {}), ...(suits ? suitVars(suits) : {}), ...(dealFrom ? { '--deal-x': `${dealFrom.x}px`, '--deal-y': `${dealFrom.y}px` } : {}) };
  if (faceDown || !card) {
    cls.push('pcard--back');
    return <div className={cls.join(' ')} style={Object.keys(overrides).length ? overrides : undefined} aria-label="Hidden card" data-testid="card-back" data-back={back || undefined} data-rarity={back ? backRarity(back) : undefined} />;
  }
  if (isJokerCard(card)) return <JokerCard card={card} small={small} legal={legal} disabled={disabled} selected={selected} onClick={onClick} enter={enter} />;
  const { rank, suit } = parseCard(card);
  if (isRed(suit)) cls.push('pcard--red');
  if (legal) cls.push('pcard--legal');
  if (disabled) cls.push('pcard--disabled');
  if (selected) cls.push('pcard--selected');
  const symbol = SUIT_SYMBOL[suit];
  const Tag = display ? 'div' : 'button';
  return (
    <Tag
      type={display ? undefined : 'button'}
      className={cls.join(' ')}
      style={{ padding: 0, font: 'inherit', ...overrides }}
      disabled={display ? undefined : disabled}
      aria-label={`${rank} of ${SUIT_NAME[suit]}`}
      aria-pressed={display ? undefined : selected}
      data-card={card}
      data-suit={suit}
      data-rank={rank}
      data-face={face ? faceStyle(face) : undefined}
      onClick={display ? undefined : () => onClick && onClick(card)}
    >
      <span className="pcard__corner">
        {rank}
        <span>{symbol}</span>
      </span>
      <CourtArt rank={rank} />
      <span className="pcard__art" aria-hidden="true" />
      <span className="pcard__center">{symbol}</span>
      <span className="pcard__corner pcard__corner--br">
        {rank}
        <span>{symbol}</span>
      </span>
    </Tag>
  );
}
