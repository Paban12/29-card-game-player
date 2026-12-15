/** Form rules shared by the player-app forms. They mirror the backend validators, so a form never sends what the server rejects. */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const USERNAME_RE = /^[A-Za-z0-9_.-]+$/;
export const MOBILE_RE = /^\+?[0-9]{8,15}$/;
export const OTP_RE = /^\d{6}$/;
export const ROOM_CODE_RE = /^[A-Za-z0-9]{4,12}$/;

const clean = (v) => String(v ?? '').trim();
export const normMobile = (v) => clean(v).replace(/[\s-]/g, '');

export const rules = {
  identifier: (v) => {
    const s = clean(v);
    if (!s) return 'Enter your username, email or mobile';
    if (s.length < 2) return 'Too short - check your username, email or mobile';
    if (s.length > 160) return 'Too long - max 160 characters';
    return null;
  },
  loginPassword: (v) => (!v ? 'Enter your password' : String(v).length > 100 ? 'Password is too long' : null),
  username: (v) => {
    const s = clean(v);
    if (!s) return 'Choose a username';
    if (s.length < 3) return 'Username must be at least 3 characters';
    if (s.length > 30) return 'Username can be at most 30 characters';
    if (!USERNAME_RE.test(s)) return 'Use only letters, numbers, _ . or -';
    return null;
  },
  email: (v) => {
    const s = clean(v);
    if (!s) return 'Enter your email';
    if (s.length > 160) return 'Email is too long';
    if (!EMAIL_RE.test(s)) return 'Enter a valid email, like name@example.com';
    return null;
  },
  mobileOptional: (v) => (!clean(v) ? null : MOBILE_RE.test(normMobile(v)) ? null : 'Enter 8-15 digits, with an optional + in front'),
  mobile: (v) => (!clean(v) ? 'Enter your mobile number' : MOBILE_RE.test(normMobile(v)) ? null : 'Enter 8-15 digits, with an optional + in front'),
  newPassword: (v) => {
    const s = String(v ?? '');
    if (!s) return 'Create a password';
    if (s.length < 8) return 'Password must be at least 8 characters';
    if (s.length > 100) return 'Password can be at most 100 characters';
    if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) return 'Password needs at least one letter and one number';
    return null;
  },
  confirm: (v, all) => (!v ? 'Confirm your password' : v !== all.password ? 'Passwords do not match' : null),
  otp: (v) => (!clean(v) ? 'Enter the 6-digit code' : OTP_RE.test(clean(v)) ? null : 'The code must be 6 digits'),
  roomCode: (v) => (!clean(v) ? 'Enter a room code' : ROOM_CODE_RE.test(clean(v)) ? null : 'Room codes are 4-12 letters or numbers'),
};

/** Run a { field: ruleName } schema over values; returns { field: message } for failing fields only. */
export function validate(schema, values) {
  const out = {};
  Object.entries(schema).forEach(([field, rule]) => {
    const fn = typeof rule === 'function' ? rule : rules[rule];
    const msg = fn ? fn(values[field], values) : null;
    if (msg) out[field] = msg;
  });
  return out;
}

/** Map a server error message to the form field it is about, so it shows under that box. */
export function serverFieldError(message) {
  const m = String(message || '').toLowerCase();
  if (!m) return null;
  if (m.includes('username')) return 'username';
  if (m.includes('email')) return 'email';
  if (m.includes('mobile')) return 'mobile';
  if (m.includes('otp') || m.includes('code')) return 'otp';
  if (m.includes('password')) return 'password';
  return null;
}

/** Password strength 0-4 for the meter on Create Account. */
export function passwordStrength(v) {
  const s = String(v || '');
  let n = 0;
  if (s.length >= 8) n += 1;
  if (/[A-Za-z]/.test(s) && /\d/.test(s)) n += 1;
  if (/[A-Z]/.test(s) && /[a-z]/.test(s)) n += 1;
  if (/[^A-Za-z0-9]/.test(s) || s.length >= 12) n += 1;
  return n;
}
