/** Rank tiers derived from player level. */
export const RANK_TIERS = [
  { key: 'Bronze', min: 1, color: '#cd7f32', glow: 'rgba(205,127,50,.45)' },
  { key: 'Silver', min: 5, color: '#c9d2dc', glow: 'rgba(201,210,220,.45)' },
  { key: 'Gold', min: 10, color: '#f2c94c', glow: 'rgba(242,201,76,.5)' },
  { key: 'Diamond', min: 20, color: '#7fe3ff', glow: 'rgba(127,227,255,.55)' },
];

export function rankForLevel(level = 1) {
  const lv = Math.max(1, Number(level) || 1);
  let idx = 0;
  RANK_TIERS.forEach((t, i) => { if (lv >= t.min) idx = i; });
  const tier = RANK_TIERS[idx];
  const next = RANK_TIERS[idx + 1] || null;
  return { ...tier, index: idx, next: next ? { key: next.key, level: next.min, levelsToGo: next.min - lv } : null };
}

/** Greeting for the hour of the day (0-23). */
export function greetingFor(hour) {
  if (hour < 5) return 'Late night';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 22) return 'Good evening';
  return 'Late night';
}

/** 'HH:MM:SS' for a millisecond span (never negative). */
export function formatCountdown(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

export const TIPS = [
  'Jack is worth 3 points, the Nine 2, and the Ace and Ten 1 each. 28 points in all, plus 1 for the last trick.',
  'Your partner sits opposite you. Win tricks together to make the contract.',
  'The highest bidder picks a hidden trump. Keep it secret until you really need it.',
  'You must follow the lead suit if you can. Only when you cannot may you ask for the trump reveal.',
  'Bid only what your hand and your partner can back up. A failed contract costs the whole team.',
  'Count the Jacks and Nines that have gone. The last Jack of a suit is the boss card.',
  'Doubling raises the stakes to x2, redoubling to x4. Decline if you are not sure.',
  'Win the last trick for a bonus point. Save a strong card for it.',
];
