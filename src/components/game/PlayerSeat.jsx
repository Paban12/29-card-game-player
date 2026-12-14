import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRobot } from '@fortawesome/free-solid-svg-icons';
import PlayerAvatar from './PlayerAvatar';
import PlayingCard from './PlayingCard';
import { FAN_CARD, fanAngles, fanBox } from '../../utils/fan';

/** Rotation of the whole fan so it opens toward the table centre: top opens down, left opens right, right opens left. */
export const FAN_FACING = { top: 180, left: 90, right: -90, bottom: 0 };

/** Table seat: avatar with turn-timer ring, name, team colour, dealer chip, fanned card backs (only counts, never faces). */
export default function PlayerSeat({ player, position, isTurn, isDealer, isBidder, offline, deadline = null }) {
  if (!player) return null;
  const count = Math.min(player.cardCount || 0, 8);
  const angles = fanAngles(count);
  const box = fanBox(count);
  const sideways = position === 'left' || position === 'right';
  const team = player.seat % 2 === 0 ? 'A' : 'B';
  const name = player.username || `Seat ${player.seat + 1}`;
  return (
    <div
      className={`seat seat--${position} seat--team-${team.toLowerCase()} ${isTurn ? 'seat--turn' : ''} ${offline ? 'seat--offline' : ''}`}
      data-testid={`seat-${player.seat}`}
      role="group"
      aria-label={`${name}, player ${player.seat + 1}, team ${team}${isTurn ? ', to play' : ''}`}
    >
      <span className="seat__avatar">
        <PlayerAvatar player={player} size={position === 'bottom' ? 40 : 44} ring active={!!isTurn} deadline={deadline} />
        {player.isRobot && (
          <span className="seat__robot" title="Robot" aria-label="Robot player" data-testid={`robot-${player.seat}`}>
            <FontAwesomeIcon icon={faRobot} />
          </span>
        )}
        {isDealer && (
          <span className="seat__chip" data-testid={`dealer-${player.seat}`} title="Dealer" aria-label="Dealer">D</span>
        )}
        <span
          className={`seat__dot ${offline ? 'seat__dot--off' : 'seat__dot--on'}`}
          role="img"
          aria-label={offline ? 'Disconnected' : 'Connected'}
          data-testid={`conn-${player.seat}`}
        />
        {position !== 'bottom' && count > 0 && (
          /* Held cards sit in FRONT of the avatar, on the side facing the table centre. */
          <div
            className={`back-fan back-fan--${position}`}
            data-testid={`back-fan-${player.seat}`}
            data-count={count}
            style={{ width: sideways ? box.height : box.width, height: sideways ? box.width : box.height }}
            aria-hidden="true"
          >
            <div className="back-fan__arc" style={{ width: box.width, height: box.height, '--face': `${FAN_FACING[position] ?? 0}deg` }}>
              {angles.map((a, i) => (
                <span key={i} className="back-fan__slot" data-testid="back-fan-card" style={{ '--rot': `${a}deg`, '--i': i, width: FAN_CARD.w, height: FAN_CARD.h, transformOrigin: `50% ${box.radius}px` }}>
                  <PlayingCard faceDown back={player.cardBack || undefined} />
                </span>
              ))}
            </div>
          </div>
        )}
      </span>
      <span className="seat__plate">
        <span className="seat__name">{name}</span>
        <span className="row seat__tags">
          <span className="seat__tag seat__tag--team" data-testid={`team-${player.seat}`}>P{player.seat + 1} - {team}</span>
          {isBidder && <span className="seat__tag seat__tag--bid">BID</span>}
          {position !== 'bottom' && (
            <span className="seat__count" data-testid={`count-${player.seat}`} aria-label={`${player.cardCount || 0} cards`}>
              {player.cardCount || 0} cards
            </span>
          )}
        </span>
      </span>
    </div>
  );
}
