import { SUIT_SYMBOL, SUIT_NAME, isRed, parseCard, isJokerCard } from '../../utils/cards';
import { backRarity, backVars, faceStyle, suitVars } from '../../utils/cosmetics';
import JokerCard from './JokerCard';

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
      data-face={face ? faceStyle(face) : undefined}
      onClick={display ? undefined : () => onClick && onClick(card)}
    >
      <span className="pcard__corner">
        {rank}
        <span>{symbol}</span>
      </span>
      <span className="pcard__center">{symbol}</span>
      <span className="pcard__corner pcard__corner--br">
        {rank}
        <span>{symbol}</span>
      </span>
    </Tag>
  );
}
