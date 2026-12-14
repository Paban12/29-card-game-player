import { useRef } from 'react';
import UserAvatarArt, { USER_AVATAR_KEYS } from './UserAvatarArt';

const COLS = 4;

/** Grid of player avatars. Arrow keys move, Enter/Space picks. */
export default function AvatarPicker({ value, onChange }) {
  const refs = useRef([]);
  const current = Math.max(0, USER_AVATAR_KEYS.indexOf(value));
  const onKey = (e, i) => {
    const map = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + COLS, ArrowUp: i - COLS, Home: 0, End: USER_AVATAR_KEYS.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = (map[e.key] + USER_AVATAR_KEYS.length) % USER_AVATAR_KEYS.length;
    refs.current[n]?.focus();
    onChange(USER_AVATAR_KEYS[n]);
  };
  return (
    <div className="avatar-picker" role="radiogroup" aria-label="Choose your avatar">
      {USER_AVATAR_KEYS.map((key, i) => (
        <button
          key={key}
          ref={(el) => { refs.current[i] = el; }}
          type="button"
          role="radio"
          aria-checked={value === key}
          aria-label={`Avatar ${i + 1}`}
          tabIndex={i === current ? 0 : -1}
          data-testid={`pick-${key}`}
          className={`avatar-picker__item ${value === key ? 'is-selected' : ''}`}
          onClick={() => onChange(key)}
          onKeyDown={(e) => onKey(e, i)}
        >
          <UserAvatarArt avatar={key} size={52} />
        </button>
      ))}
    </div>
  );
}
