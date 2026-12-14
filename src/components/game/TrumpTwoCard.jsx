import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock } from '@fortawesome/free-solid-svg-icons';
import { SUIT_NAME, SUIT_SYMBOL, isRed } from '../../utils/cards';

/**
 * The trump marker is a TWO card. Face-down (with a lock) while the trump is hidden or unknown to me;
 * face-up with the suit symbol once I know it (declarer) or it has been revealed.
 */
export default function TrumpTwoCard({ suit = null, revealed = false, unset = false }) {
  if (!suit) {
    const label = unset ? 'Trump not chosen yet' : 'Hidden trump';
    return (
      <div className="two two--hidden" data-testid="trump-two-hidden" role="img" aria-label={`${label}, card face down`}>
        <span className="two__back" aria-hidden="true">
          <FontAwesomeIcon icon={faLock} className="two__lock" />
        </span>
        <span className="two__caption">{label}</span>
      </div>
    );
  }
  const red = isRed(suit);
  const symbol = SUIT_SYMBOL[suit];
  return (
    <div className={`two two--face two--${red ? 'red' : 'black'}`} data-testid="trump-two-face" data-suit={suit} role="img" aria-label={`Trump: 2 of ${SUIT_NAME[suit]}${revealed ? '' : ', only you know it'}`}>
      <span className="two__card" aria-hidden="true">
        <span className="two__corner">2<span>{symbol}</span></span>
        <span className="two__center">{symbol}</span>
        <span className="two__corner two__corner--br">2<span>{symbol}</span></span>
      </span>
      <span className="two__caption">{revealed ? `Trump ${symbol}` : `Your trump ${symbol}`}</span>
    </div>
  );
}
