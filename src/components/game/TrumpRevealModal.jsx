import { SUIT_SYMBOL, SUIT_NAME, isRed } from '../../utils/cards';
import { useBodyLock } from '../../utils/useBodyLock';

export default function TrumpRevealModal({ reveal, players = [], onClose }) {
  useBodyLock(!!(reveal && reveal.suit));
  if (!reveal || !reveal.suit) return null;
  const by = players.find((p) => p.seat === reveal.bySeat);
  return (
    <div className="overlay" role="dialog" aria-label="Trump revealed" data-testid="trump-modal">
      <div className="modal">
        <h3>Trump revealed</h3>
        <div className={`modal__suit flip-reveal ${isRed(reveal.suit) ? 'modal__suit--red' : ''}`}>{SUIT_SYMBOL[reveal.suit]}</div>
        <p>{SUIT_NAME[reveal.suit]} is trump{by ? ` (asked by ${by.username})` : ''}.</p>
        <button type="button" className="btn btn--primary btn--block" onClick={onClose}>
          Continue
        </button>
      </div>
    </div>
  );
}
