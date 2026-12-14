import PlayingCard from './PlayingCard';
import { SUITS, SUIT_NAME, suitSummary } from '../../utils/cards';

/** Face-up view of MY cards inside the trump modal, grouped by suit. Only the viewer's own hand is ever passed in. */
export default function TrumpHand({ hand = [], highlight = null }) {
  if (!hand.length) return null;
  const sum = suitSummary(hand);
  return (
    <div className="trump-hand" data-testid="trump-hand" role="group" aria-label="Your cards">
      {SUITS.filter((s) => sum[s].count > 0).map((s) => (
        <div key={s} className={`trump-hand__group ${highlight === s ? 'trump-hand__group--on' : ''}`} data-testid={`trump-hand-${s}`} aria-label={`${SUIT_NAME[s]}: ${sum[s].count}`}>
          {sum[s].cards.map((c) => (
            <PlayingCard key={c} card={c} display small />
          ))}
        </div>
      ))}
    </div>
  );
}

export const suitHint = (sum) => `${sum.count} ${sum.count === 1 ? 'card' : 'cards'} \u00B7 ${sum.points} pts`;
