/**
 * Sound effects made with the Web Audio API (no audio files). Browsers and the Android WebView keep audio
 * locked until the first tap, so `unlockAudio()` is wired to the first pointer/key event.
 */
let ctx = null;
let master = null;
let enabled = true;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch {
      ctx = null;
    }
  }
  return ctx;
}

export function setSoundEnabled(on) { enabled = !!on; }
export function isSoundEnabled() { return enabled; }

/** Resume the audio engine; call from a user gesture. Safe to call many times. */
export function unlockAudio() {
  const c = getCtx();
  if (c && c.state === 'suspended' && c.resume) c.resume().catch(() => {});
  return c;
}

let unlockInstalled = false;
export function installAudioUnlock() {
  if (unlockInstalled || typeof window === 'undefined') return;
  unlockInstalled = true;
  const go = () => { unlockAudio(); };
  ['pointerdown', 'touchstart', 'keydown', 'click'].forEach((ev) => window.addEventListener(ev, go, { passive: true, capture: true }));
}

function tone(c, { f = 440, f2 = null, t = 0, d = 0.12, type = 'sine', v = 0.3, attack = 0.005 }) {
  const start = c.currentTime + t;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, start);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, start + d);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(v, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + d);
  o.connect(g); g.connect(master);
  o.start(start); o.stop(start + d + 0.02);
}

function noise(c, { t = 0, d = 0.08, v = 0.25, hp = 1500 }) {
  const start = c.currentTime + t;
  const len = Math.max(1, Math.floor(c.sampleRate * d));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filt = c.createBiquadFilter();
  filt.type = 'highpass';
  filt.frequency.value = hp;
  const g = c.createGain();
  g.gain.value = v;
  src.connect(filt); filt.connect(g); g.connect(master);
  src.start(start);
}

const SOUNDS = {
  tap: (c) => tone(c, { f: 880, f2: 660, d: 0.06, type: 'triangle', v: 0.12 }),
  card: (c) => { noise(c, { d: 0.09, v: 0.35, hp: 1800 }); tone(c, { f: 220, f2: 140, d: 0.08, type: 'triangle', v: 0.15 }); },
  deal: (c) => [0, 0.07, 0.14, 0.21].forEach((t) => noise(c, { t, d: 0.06, v: 0.22, hp: 2200 })),
  myTurn: (c) => { tone(c, { f: 660, d: 0.12, v: 0.2 }); tone(c, { f: 990, t: 0.1, d: 0.18, v: 0.2 }); },
  bid: (c) => tone(c, { f: 520, f2: 780, d: 0.12, type: 'triangle', v: 0.18 }),
  pass: (c) => tone(c, { f: 400, f2: 260, d: 0.14, type: 'triangle', v: 0.14 }),
  trump: (c) => [523, 659, 784].forEach((f, i) => tone(c, { f, t: i * 0.07, d: 0.22, type: 'triangle', v: 0.18 })),
  double: (c) => { tone(c, { f: 196, d: 0.25, type: 'sawtooth', v: 0.12 }); tone(c, { f: 392, t: 0.12, d: 0.3, type: 'square', v: 0.08 }); },
  trickWin: (c) => [659, 880].forEach((f, i) => tone(c, { f, t: i * 0.09, d: 0.2, v: 0.2 })),
  trickLose: (c) => tone(c, { f: 330, f2: 247, d: 0.25, type: 'triangle', v: 0.15 }),
  coin: (c) => { tone(c, { f: 988, d: 0.08, type: 'square', v: 0.1 }); tone(c, { f: 1319, t: 0.08, d: 0.28, type: 'square', v: 0.1 }); },
  win: (c) => [523, 659, 784, 1047].forEach((f, i) => tone(c, { f, t: i * 0.12, d: 0.35, type: 'triangle', v: 0.2 })),
  lose: (c) => [392, 349, 311].forEach((f, i) => tone(c, { f, t: i * 0.16, d: 0.35, type: 'triangle', v: 0.16 })),
  error: (c) => tone(c, { f: 180, d: 0.18, type: 'square', v: 0.08 }),
};

const last = {};
/** Play a named effect. Silent when sound is off, audio is unavailable, or the same effect fired <40 ms ago. */
export function playSound(name) {
  if (!enabled || !SOUNDS[name]) return false;
  const c = getCtx();
  if (!c) return false;
  if (c.state === 'suspended') { if (c.resume) c.resume().catch(() => {}); }
  const now = Date.now();
  if (last[name] && now - last[name] < 40) return false;
  last[name] = now;
  try { SOUNDS[name](c); return true; } catch { return false; }
}

export const SOUND_NAMES = Object.keys(SOUNDS);
