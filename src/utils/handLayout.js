/**
 * Hand geometry: how far apart (px) the cards sit and how much the fan tilts so that n cards
 * (1-8 or more) always fit inside `width` with an even overlap and no card cut by the screen edge.
 * Cards are rotated about a pivot below the hand, so the outer cards swing outwards; that swing is reserved.
 */
export const HAND_PAD = 8;

export function handLayout(n, width, { cardW = 52, cardH = 76, maxStep = 0.72 } = {}) {
  if (n <= 0) return { step: 0, overlap: 0, angles: [], extent: 0 };
  const w = Math.max(width || 0, cardW + 2 * HAND_PAD);
  // tilt shrinks as the hand gets crowded; 3.2deg per card step, at most 12deg either side
  const per = n > 1 ? Math.min(3.2, 24 / (n - 1)) : 0;
  const half = Math.min(12, ((n - 1) * per) / 2);
  const rad = (half * Math.PI) / 180;
  const swing = n > 1 ? Math.ceil(1.2 * cardH * Math.sin(rad) + (cardH / 2) * Math.sin(rad) + 2) : 0;
  const avail = Math.max(cardW, w - 2 * HAND_PAD - 2 * swing);
  const step = n > 1 ? Math.min(cardW * maxStep, (avail - cardW) / (n - 1)) : 0;
  const angles = Array.from({ length: n }, (_, i) => (n > 1 ? Math.round((i - (n - 1) / 2) * per * 100) / 100 : 0));
  return { step, overlap: Math.round((step - cardW) * 100) / 100, angles, extent: Math.round(cardW + (n - 1) * step + 2 * swing) };
}
