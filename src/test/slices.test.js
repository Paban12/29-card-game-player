import { describe, it, expect } from 'vitest';
import { createStore } from '../store/store';
import { gameStateReceived, gameEventReceived, selectPhase, selectCurrentTurn, selectGame } from '../features/game/gameSlice';
import { selectPlayerCards, selectLegalCards, selectCard } from '../features/cards/cardSlice';
import { selectCurrentBid } from '../features/bidding/biddingSlice';
import { selectTrumpSuit } from '../features/trump/trumpSlice';
import { selectTeamScore } from '../features/score/scoreSlice';
import { selectConnectionStatus, socketConnected, socketReconnecting } from '../features/socket/socketSlice';
import { selectCurrentUser, forceLogout, userUpdated } from '../features/auth/authSlice';
import { messageReceived, selectMessages } from '../features/chat/chatSlice';
import { notificationReceived, selectUnreadCount } from '../features/notification/notificationSlice';
import { sampleGame } from './utils';

describe('redux slices', () => {
  it('gameStateReceived fans out to every slice', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame({ trump: { selected: true, suit: 'H', revealed: false, declarerSeat: 0 } })));
    const s = store.getState();
    expect(selectPhase(s)).toBe('GAME_PLAYING');
    expect(selectCurrentTurn(s)).toBe(0);
    expect(selectPlayerCards(s)).toHaveLength(4);
    expect(selectLegalCards(s)).toEqual(['9S', 'AD']);
    expect(selectCurrentBid(s)).toBe(17);
    expect(selectTrumpSuit(s)).toBe('H');
    expect(selectTeamScore(s, 'B').points).toBe(5);
    expect(selectTeamScore(s).points).toBe(3); // own team A
  });

  it('hidden trump suit stays null for non-declarers', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame()));
    expect(selectTrumpSuit(store.getState())).toBeNull();
    store.dispatch(gameEventReceived({ type: 'trumpRevealed', data: { suit: 'D', seat: 1 } }));
    expect(selectTrumpSuit(store.getState())).toBe('D');
    expect(store.getState().game.trumpReveal.suit).toBe('D');
  });

  it('cardPlayed event updates trick, hand and opponent card count', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame()));
    store.dispatch(gameEventReceived({ type: 'cardPlayed', data: { seat: 1, card: '8H' } }));
    store.dispatch(gameEventReceived({ type: 'cardPlayed', data: { seat: 0, card: 'JH' } }));
    const g = selectGame(store.getState());
    expect(g.currentTrick.plays).toEqual([{ seat: 1, card: '8H' }, { seat: 0, card: 'JH' }]);
    expect(g.players[1].cardCount).toBe(3);
    expect(selectPlayerCards(store.getState())).not.toContain('JH');
  });

  it('trickCompleted and scoreUpdated events', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame()));
    store.dispatch(gameEventReceived({ type: 'trickCompleted', data: { winnerSeat: 2, plays: [{ seat: 2, card: 'JD' }] } }));
    expect(store.getState().game.trickResult.winnerSeat).toBe(2);
    expect(store.getState().game.trickResult.points).toBeNull();
    store.dispatch(gameEventReceived({ type: 'scoreUpdated', data: { scores: { A: { points: 9, tricks: 3 }, B: { points: 5, tricks: 2 } } } }));
    expect(selectTeamScore(store.getState(), 'A').points).toBe(9);
  });

  it('selecting a card toggles selection and a new state clears stale selection', () => {
    const store = createStore();
    store.dispatch(gameStateReceived(sampleGame()));
    store.dispatch(selectCard('9S'));
    expect(store.getState().cards.selected).toBe('9S');
    store.dispatch(selectCard('9S'));
    expect(store.getState().cards.selected).toBeNull();
    store.dispatch(selectCard('AD'));
    store.dispatch(gameStateReceived(sampleGame({ myCards: ['JH'], legalCards: [] })));
    expect(store.getState().cards.selected).toBeNull();
  });

  it('socket, auth, chat and notification slices', () => {
    const store = createStore();
    expect(selectConnectionStatus(store.getState())).toBe('disconnected');
    store.dispatch(socketReconnecting(2));
    expect(selectConnectionStatus(store.getState())).toBe('reconnecting');
    store.dispatch(socketConnected());
    expect(selectConnectionStatus(store.getState())).toBe('connected');
    store.dispatch(userUpdated({ id: 'u1', username: 'neo' }));
    expect(selectCurrentUser(store.getState()).username).toBe('neo');
    store.dispatch(forceLogout());
    expect(selectCurrentUser(store.getState())).toBeNull();
    store.dispatch(messageReceived({ id: 'm1', text: 'hi', username: 'bob' }));
    store.dispatch(messageReceived({ id: 'm1', text: 'hi', username: 'bob' }));
    expect(selectMessages(store.getState())).toHaveLength(1);
    store.dispatch(notificationReceived({ id: 'n1', title: 'x' }));
    expect(selectUnreadCount(store.getState())).toBe(1);
  });
});
