/** Shared fan geometry: one place decides the angle of every card in an arc (opponent backs and my own hand). */
export const FAN_CARD = { w: 24, h: 34, pivot: 14 };

/** Angle (deg) for card i of n: evenly spread, `step` degrees apart, capped at `max` total. */
export function fanAngles(n, { step = 9, max = 60 } = {}) {
  if (n <= 0) return [];
  if (n === 1) return [0];
  const total = Math.min(max, (n - 1) * step);
  const per = total / (n - 1);
  return Array.from({ length: n }, (_, i) => Math.round((i - (n - 1) / 2) * per * 100) / 100);
}

/** Bounding box (px) of an opponent fan whose pivot sits below the bottom-centre of the cards. */
export function fanBox(n, { w, h, pivot } = FAN_CARD, opts) {
  const r = h + pivot;
  const angles = fanAngles(n, opts);
  const half = Math.abs(angles[angles.length - 1] || 0) * (Math.PI / 180);
  const width = Math.ceil(2 * ((w / 2) * Math.cos(half) + r * Math.sin(half))) + 4;
  return { width: Math.max(width, w + 4), height: r + 2, radius: r };
}
