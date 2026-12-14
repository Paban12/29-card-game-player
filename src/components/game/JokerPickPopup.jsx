import { useState } from 'react';
import JokerCard from './JokerCard';

/** Declarer-only joker pick: 4 face-down slots; the chosen slot flips to show a hit (joker) or a miss. */
export default function JokerPickPopup({ jokerPick, onPick, submitting = false, readOnly = false }) {
  const jp = jokerPick || {};
  const [hover, setHover] = useState(null);
  const done = jp.status === 'DONE' || jp.pickedSlot !== null;
  const can = !!jp.canPick && !readOnly && !done && !submitting;
  return (
    <div className="popup-backdrop" data-testid="joker-pick-popup">
      <div className="popup popup--joker panel-sheet" role="dialog" aria-modal="true" aria-label="Joker pick">
        <b className="popup__title">{can ? 'Pick a card - a joker may be hiding' : done ? (jp.hit ? 'Joker found!' : 'No joker this time') : 'Waiting for the declarer to pick a joker...'}</b>
        <div className="joker-slots">
          {[0, 1, 2, 3].map((slot) => {
            const picked = jp.pickedSlot === slot;
            return (
              <button
                key={slot}
                type="button"
                data-testid={`joker-slot-${slot}`}
                className={`joker-slot ${picked ? 'joker-slot--picked' : ''} ${picked && jp.hit ? 'joker-slot--hit' : ''} ${picked && !jp.hit ? 'joker-slot--miss' : ''} ${hover === slot && can ? 'joker-slot--hover' : ''}`}
                aria-label={`Slot ${slot + 1}${picked ? (jp.hit ? ', joker' : ', empty') : ''}`}
                disabled={!can}
                onMouseEnter={() => setHover(slot)}
                onMouseLeave={() => setHover(null)}
                onClick={() => onPick && onPick(slot)}
              >
                <span className="joker-slot__inner">
                  <span className="joker-slot__back pcard pcard--back" />
                  <span className="joker-slot__front">
                    {picked && jp.hit ? <JokerCard card={jp.joker || 'JK1'} small staticView /> : <span className="joker-slot__empty">Empty</span>}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        {done && jp.hit && jp.swappedCard && <p className="muted popup__note" data-testid="joker-swapped">Swapped out: {jp.swappedCard}</p>}
      </div>
    </div>
  );
}
