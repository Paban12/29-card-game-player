/** Player avatar catalog: avatar-1 .. avatar-12. Emoji on a coloured circle, no external assets. */
const FACES = [
  '\u{1F981}', // lion
  '\u{1F42F}', // tiger
  '\u{1F98A}', // fox
  '\u{1F43C}', // panda
  '\u{1F985}', // eagle
  '\u{1F409}', // dragon
  '\u{1F43A}', // wolf
  '\u{1F428}', // koala
  '\u{1F438}', // frog
  '\u{1F984}', // unicorn
  '\u{1F419}', // octopus
  '\u{1F427}', // penguin
];
const BG = ['#f59e0b', '#ef4444', '#f97316', '#64748b', '#0ea5e9', '#10b981', '#6366f1', '#14b8a6', '#84cc16', '#ec4899', '#8b5cf6', '#06b6d4'];

export const USER_AVATAR_KEYS = FACES.map((_, i) => `avatar-${i + 1}`);
export const isUserAvatar = (key) => typeof key === 'string' && USER_AVATAR_KEYS.includes(key);

// Old profiles saved the emoji itself. Map it back to its key.
export const normalizeUserAvatar = (value) => {
  if (isUserAvatar(value)) return value;
  const i = FACES.indexOf(value);
  return i >= 0 ? USER_AVATAR_KEYS[i] : null;
};

export default function UserAvatarArt({ avatar, size = 40, title }) {
  const key = normalizeUserAvatar(avatar) || USER_AVATAR_KEYS[0];
  const i = USER_AVATAR_KEYS.indexOf(key);
  return (
    <span
      className="user-avatar-art"
      role="img"
      aria-label={title || `Avatar ${i + 1}`}
      style={{
        width: size, height: size, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        background: `radial-gradient(circle at 35% 30%, #ffffff55, transparent 60%), ${BG[i]}`, fontSize: size * 0.58, lineHeight: 1,
      }}
    >
      {FACES[i]}
    </span>
  );
}
