export const SUITS = ['S', 'H', 'D', 'C'];
export const SUIT_SYMBOL = { H: '♥', D: '♦', C: '♣', S: '♠' };
export const SUIT_NAME = { H: 'Hearts', D: 'Diamonds', C: 'Clubs', S: 'Spades' };
export const isRed = (suit) => suit === 'H' || suit === 'D';

// 29 ordering high -> low: J 9 A 10 K Q 8 7
const ORDER = ['J', '9', 'A', '10', 'K', 'Q', '8', '7'];
export const CARD_POINTS = { J: 3, 9: 2, A: 1, 10: 1, K: 0, Q: 0, 8: 0, 7: 0 };

export const isJokerCard = (card) => card === 'JK1' || card === 'JK2';

export function parseCard(card) {
  if (!card || typeof card !== 'string') return null;
  if (isJokerCard(card)) return { rank: 'JK', suit: 'JK', joker: true };
  return { rank: card.slice(0, -1), suit: card.slice(-1) };
}
export const cardPoints = (card) => CARD_POINTS[parseCard(card)?.rank] || 0;

export function sortHand(cards) {
  const suitIdx = (s) => SUITS.indexOf(s);
  return [...cards].sort((a, b) => {
    const pa = parseCard(a);
    const pb = parseCard(b);
    if (!pa || !pb) return 0;
    if (pa.suit !== pb.suit) return suitIdx(pa.suit) - suitIdx(pb.suit);
    return ORDER.indexOf(pa.rank) - ORDER.indexOf(pb.rank);
  });
}

/**
 * Seat position relative to me, ANTICLOCKWISE play direction (turn order seat -> seat+1):
 * 0 = bottom (me), 1 = right (next seat), 2 = top (partner), 3 = left (previous seat).
 */
export const relativeSeat = (seat, mySeat) => (((seat - mySeat) % 4) + 4) % 4;
export const teamOfSeat = (seat) => (seat % 2 === 0 ? 'A' : 'B');
export const POSITIONS = ['bottom', 'right', 'top', 'left'];
export const positionOfSeat = (seat, mySeat) => POSITIONS[relativeSeat(seat, mySeat)];
/** Team A = Player 1 + 3 (seats 0, 2), Team B = Player 2 + 4 (seats 1, 3). */
export const TEAM_LABEL = { A: 'Team A (P1+P3)', B: 'Team B (P2+P4)' };
export const playerLabel = (seat) => `P${seat + 1}`;

/** Per-suit summary of a hand: { S: {cards, count, points}, ... }. Jokers are ignored. */
export function suitSummary(hand = []) {
  const out = Object.fromEntries(SUITS.map((s) => [s, { cards: [], count: 0, points: 0 }]));
  sortHand(hand).forEach((c) => {
    const p = parseCard(c);
    if (!p || p.joker || !out[p.suit]) return;
    out[p.suit].cards.push(c);
    out[p.suit].count += 1;
    out[p.suit].points += CARD_POINTS[p.rank] || 0;
  });
  return out;
}
