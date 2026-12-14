import { useEffect, useRef, useState } from 'react';
import PlayingCard from './PlayingCard';
import { SUIT_SYMBOL, SUIT_NAME, isRed, parseCard } from '../../utils/cards';

/** Non-interactive card face (the slot itself is the button, so it cannot nest a card button). */
function StaticFace({ card }) {
  const { rank, suit } = parseCard(card);
  return (
    <span className={`pcard pcard--static ${isRed(suit) ? 'pcard--red' : ''}`} data-card={card} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
      <b>{rank}</b>
      <span aria-hidden="true">{SUIT_SYMBOL[suit]}</span>
    </span>
  );
}

/**
 * Indicator for the 7th card. The declarer sees the card while it is hidden (small "only you" chip);
 * everybody sees a face-down card that flips once the trump is revealed.
 */
export default function SeventhCardIndicator({ seventh, flipping = false, onFlipEnd }) {
  const sc = seventh || {};
  useEffect(() => {
    if (!flipping) return undefined;
    const t = setTimeout(() => onFlipEnd && onFlipEnd(), 900);
    return () => clearTimeout(t);
  }, [flipping, onFlipEnd]);
  if (!sc.enabled || !sc.selected) return null;
  const known = !!sc.card;
  const revealed = sc.status === 'REVEALED';
  const suit = sc.suit || (sc.card ? sc.card.slice(-1) : null);
  return (
    <div className={`seventh ${revealed ? 'seventh--revealed' : ''} ${flipping ? 'seventh--flip' : ''}`} data-testid="seventh-card-indicator" role="status"
      aria-label={revealed ? `7th card revealed: ${sc.card}` : known ? `Your face-down 7th card is ${sc.card}` : '7th card chosen, face down'}>
      <span className="seventh__card">
        <span className="seventh__face seventh__face--back"><PlayingCard faceDown small /></span>
        <span className="seventh__face seventh__face--front">{known ? <PlayingCard card={sc.card} small disabled /> : <PlayingCard faceDown small />}</span>
      </span>
      <span className="seventh__caption">
        {revealed ? `7th card ${suit ? SUIT_SYMBOL[suit] : ''}` : known ? `Your 7th card ${suit ? SUIT_SYMBOL[suit] : ''}` : '7th card'}
        {suit && revealed && <span className="sr-only"> {SUIT_NAME[suit]}</span>}
      </span>
    </div>
  );
}

/**
 * Hidden 7th card pick (phase SEVENTH_CARD_PICK). The declarer sees 4 face-down cards and taps one; the picked card flips to
 * show the card and the trump suit badge, then the popup closes. Everybody else only sees "Declarer picked a hidden 7th card"
 * with a face-down card. The server never sends the slot -> card mapping.
 */
export function SeventhCardPickPopup({ seventh, phase, onPick, submitting = false, dwellMs = 1800 }) {
  const sc = seventh || {};
  const picking = phase === 'SEVENTH_CARD_PICK';
  const [showResult, setShowResult] = useState(false);
  const wasPicking = useRef(false);
  useEffect(() => {
    if (picking) {
      wasPicking.current = true;
      return undefined;
    }
    if (wasPicking.current && sc.selected) {
      wasPicking.current = false;
      setShowResult(true);
      const t = setTimeout(() => setShowResult(false), dwellMs);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [picking, sc.selected, dwellMs]);
  if (!picking && !showResult) return null;
  const canPick = picking && !!sc.canPick && !submitting && sc.pickedSlot === null;
  const known = !!sc.card; // only ever the declarer (or everybody once revealed)
  const suit = sc.suit || (sc.card ? sc.card.slice(-1) : null);
  const pickedSlot = sc.pickedSlot ?? null;
  const declarerView = !!sc.canPick || known;
  const title = canPick
    ? 'Pick a hidden 7th card'
    : declarerView
      ? known ? 'Your hidden 7th card' : 'Picking...'
      : picking ? 'Declarer is picking a hidden 7th card...' : 'Declarer picked a hidden 7th card';
  return (
    <div className="popup-backdrop" data-testid="seventh-pick-popup">
      <div className="popup popup--seventh panel-sheet" role="dialog" aria-modal="true" aria-label="Hidden 7th card pick">
        <b className="popup__title">{title}</b>
        {declarerView ? (
          <div className="joker-slots seventh-slots">
            {[0, 1, 2, 3].map((slot) => {
              const picked = pickedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  data-testid={`seventh-slot-${slot}`}
                  className={`joker-slot seventh-slot ${picked ? 'joker-slot--picked seventh-slot--picked' : ''}`}
                  aria-label={picked && known ? `Slot ${slot + 1}, ${sc.card}` : `Slot ${slot + 1}, face down`}
                  disabled={!canPick}
                  onClick={() => onPick && onPick(slot)}
                >
                  <span className="joker-slot__inner">
                    <span className="joker-slot__back pcard pcard--back" />
                    <span className="joker-slot__front">{picked && known ? <StaticFace card={sc.card} /> : null}</span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="seventh-others" data-testid="seventh-hidden-view"><PlayingCard faceDown /></div>
        )}
        {declarerView && known && suit && (
          <p className="seventh-suit" data-testid="seventh-suit-badge" role="status">Trump suit: <b className={`seventh-suit__badge ${suit === 'H' || suit === 'D' ? 'is-red' : ''}`}>{SUIT_SYMBOL[suit]} {SUIT_NAME[suit]}</b></p>
        )}
      </div>
    </div>
  );
}
export { SeventhCardIndicator };
