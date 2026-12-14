import { useState } from 'react';
import { SUITS, SUIT_SYMBOL, SUIT_NAME, isRed } from '../../utils/cards';

export default function TrumpSelector({ onSelect, submitting, disabled }) {
  const [suit, setSuit] = useState(null);
  return (
    <div className="panel-sheet" data-testid="trump-selector">
      <b>Choose your hidden trump suit</b>
      <div className="suit-picker">
        {SUITS.map((s) => (
          <button key={s} type="button" className={`${isRed(s) ? 'red' : ''} ${suit === s ? 'on' : ''}`} aria-label={SUIT_NAME[s]} disabled={disabled || submitting} onClick={() => setSuit(s)}>
            {SUIT_SYMBOL[s]}
          </button>
        ))}
      </div>
      <button type="button" className="btn btn--primary btn--block" disabled={!suit || disabled || submitting} onClick={() => onSelect(suit)}>
        Confirm trump
      </button>
    </div>
  );
}
