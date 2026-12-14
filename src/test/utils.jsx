import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { createStore } from '../store/store';

export function renderWithProviders(ui, { store = createStore(), route = '/', routes } = {}) {
  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>{routes || ui}</MemoryRouter>
    </Provider>
  );
  return { store, ...view };
}

export const sampleGame = (over = {}) => ({
  gameId: 'g1',
  roomId: 'r1',
  phase: 'GAME_PLAYING',
  mySeat: 0,
  myTeam: 'A',
  myCards: ['JH', '9S', 'AD', '7C'],
  players: [
    { seat: 0, team: 'A', userId: 'u1', username: 'me', isRobot: false, connected: true, cardCount: 4 },
    { seat: 1, team: 'B', userId: 'u2', username: 'bob', isRobot: false, connected: true, cardCount: 4 },
    { seat: 2, team: 'A', userId: null, username: 'Bot A', isRobot: true, connected: true, cardCount: 4 },
    { seat: 3, team: 'B', userId: 'u4', username: 'dan', isRobot: false, connected: true, cardCount: 4 },
  ],
  dealerSeat: 3,
  currentTurnSeat: 0,
  turnDeadline: null,
  bidding: { currentBid: 17, currentBidderSeat: 1, highestBidderSeat: 1, history: [{ seat: 1, action: 'bid', amount: 17 }], minBid: 16, maxBid: 29 },
  trump: { selected: true, revealed: false, declarerSeat: 1 },
  currentTrick: { leadSeat: 0, plays: [] },
  lastTrick: null,
  trickNumber: 1,
  scores: { A: { points: 3, tricks: 1 }, B: { points: 5, tricks: 2 } },
  contract: { amount: 17, teamId: 'B' },
  legalCards: ['9S', 'AD'],
  matchScore: { A: 0, B: 0, target: 6 },
  result: null,
  ...over,
});
