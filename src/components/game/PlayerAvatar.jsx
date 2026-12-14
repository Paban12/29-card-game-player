import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRobot } from '@fortawesome/free-solid-svg-icons';
import RobotAvatar, { isRobotAvatar } from '../RobotAvatar';
import UserAvatarArt, { normalizeUserAvatar } from '../UserAvatarArt';
import useCountdown, { ringTone } from '../../utils/useCountdown';

const RING_PAD = 7; // px of ring drawn around the avatar
const R = 20;
const CIRC = 2 * Math.PI * R;

function Face({ player, size }) {
  const name = player?.username || player?.displayName || '?';
  const style = { width: size, height: size, fontSize: size * 0.4 };
  if (isRobotAvatar(player?.avatar)) {
    return (
      <span className="avatar avatar--robot" style={style} title={name}>
        <RobotAvatar avatar={player.avatar} size={size} title={name} />
      </span>
    );
  }
  if (player?.isRobot) {
    return (
      <span className="avatar avatar--robot" style={style} title="Robot">
        <FontAwesomeIcon icon={faRobot} />
      </span>
    );
  }
  if (normalizeUserAvatar(player?.avatar)) {
    return (
      <span className="avatar avatar--art" style={style} title={name}>
        <UserAvatarArt avatar={player.avatar} size={size} title={name} />
      </span>
    );
  }
  return (
    <span className="avatar" style={style}>
      {player?.avatar && /^(https?:|\/|data:)/.test(player.avatar) ? <img src={player.avatar} alt={name} /> : name.slice(0, 2).toUpperCase()}
    </span>
  );
}

/** Circular countdown drawn around the avatar. Only mounted for the seat whose turn it is. */
export function AvatarTimerRing({ deadline, size }) {
  const { left, total } = useCountdown(deadline, true);
  if (left === null) return null;
  const frac = Math.min(1, left / total);
  const tone = ringTone(left, total);
  return (
    <>
      <svg className={`avatar-timer__ring avatar-timer__ring--${tone} ${left <= 5 ? 'avatar-timer__ring--pulse' : ''}`} viewBox="0 0 48 48" aria-hidden="true" data-testid="avatar-timer-ring" data-tone={tone}>
        <circle className="avatar-timer__track" cx="24" cy="24" r={R} />
        <circle className="avatar-timer__arc" cx="24" cy="24" r={R} strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - frac)} />
      </svg>
      <span className={`avatar-timer__secs avatar-timer__secs--${tone}`} data-testid="avatar-timer" role="timer" aria-label={`${left} seconds left`} style={{ fontSize: Math.max(10, size * 0.26) }}>
        {left}s
      </span>
    </>
  );
}

/**
 * Player avatar. With `ring` the avatar is wrapped so a countdown ring can be drawn around it;
 * the ring (and seconds badge) only renders while `active` and a `deadline` is known.
 */
export default function PlayerAvatar({ player, size = 44, ring = false, active = false, deadline = null, showLevel = true }) {
  const lvl = showLevel && !player?.isRobot && Number.isFinite(Number(player?.level)) && Number(player.level) > 0 ? Number(player.level) : null;
  const chip = lvl ? <span className="lvl-chip" style={{ fontSize: Math.max(9, size * 0.24) }} data-testid="level-chip" aria-label={`Level ${lvl}`}>{lvl}</span> : null;
  if (!ring) {
    if (!chip) return <Face player={player} size={size} />;
    return <span className="avatar-lvl" style={{ width: size, height: size }}><Face player={player} size={size} />{chip}</span>;
  }
  const box = size + RING_PAD * 2;
  return (
    <span className={`avatar-wrap ${active ? 'avatar-wrap--active' : ''}`} style={{ width: box, height: box }} data-testid="avatar-wrap">
      <Face player={player} size={size} />
      {chip}
      {active && deadline && <AvatarTimerRing deadline={deadline} size={size} />}
    </span>
  );
}
