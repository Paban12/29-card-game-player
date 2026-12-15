import { useState } from 'react';
import { SUITS, SUIT_SYMBOL, SUIT_NAME, isRed, suitSummary } from '../../utils/cards';
import TrumpHand, { suitHint } from './TrumpHand';

/**
 * Declarer-only trump popup: four large suit cards and, when 7th card mode is on, a "Seventh card" option
 * (trump = suit of your 7th dealt card, kept face down). Nothing is sent until the declarer confirms.
 */
export default function TrumpSelectPopup({ onSelect, onSeventh, submitting = false, disabled = false, seventhEnabled = false, hiddenTrump = true, hand = [] }) {
  const [choice, setChoice] = useState(null); // suit letter or 'SEVENTH'
  const busy = disabled || submitting;
  const sum = suitSummary(hand);
  const confirm = () => {
    if (!choice) return;
    if (choice === 'SEVENTH') onSeventh && onSeventh();
    else onSelect && onSelect(choice);
  };
  return (
    <div className="popup-backdrop popup-backdrop--trump" data-testid="trump-select-popup">
      <div className="popup popup--trump panel-sheet" role="dialog" aria-modal="true" aria-label="Choose trump" data-testid="trump-selector">
        <b className="popup__title">{hiddenTrump ? 'Choose your hidden trump' : 'Choose the trump suit'}</b>
        <TrumpHand hand={hand} highlight={choice} />
        <div className="suit-cards" role="radiogroup" aria-label="Trump suit">
          {SUITS.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={choice === s}
              aria-label={SUIT_NAME[s]}
              data-testid={`trump-suit-${s}`}
              className={`suit-card ${isRed(s) ? 'suit-card--red' : ''} ${choice === s ? 'suit-card--on' : ''}`}
              disabled={busy}
              onClick={() => setChoice(s)}
            >
              <span className="suit-card__corner">{SUIT_SYMBOL[s]}</span>
              <span className="suit-card__pip">{SUIT_SYMBOL[s]}</span>
              <span className="suit-card__name">{SUIT_NAME[s]}</span>
              {hand.length > 0 && <span className="suit-card__hint" data-testid={`trump-hint-${s}`}>{suitHint(sum[s])}</span>}
            </button>
          ))}
          {seventhEnabled && (
            <button
              type="button"
              role="radio"
              aria-checked={choice === 'SEVENTH'}
              aria-label="Seventh card"
              data-testid="trump-seventh"
              className={`suit-card suit-card--seventh ${choice === 'SEVENTH' ? 'suit-card--on' : ''}`}
              disabled={busy}
              onClick={() => setChoice('SEVENTH')}
            >
              <span className="suit-card__pip">7</span>
              <span className="suit-card__name">7th card</span>
              <span className="suit-card__hint">Suit of your 7th card, face down</span>
            </button>
          )}
        </div>
        <button type="button" className="btn btn--primary btn--block" data-testid="trump-confirm" disabled={!choice || busy} onClick={confirm}>
          {choice === 'SEVENTH' ? 'Use 7th card as trump' : 'Confirm trump'}
        </button>
      </div>
    </div>
  );
}
