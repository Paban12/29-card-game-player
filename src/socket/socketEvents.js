import { toast } from 'react-toastify';
import { createSocket, disconnectSocket, emitAction, startHeartbeat } from './socketClient';
import {
  socketAuthenticated,
  socketConnected,
  socketConnecting,
  socketDisconnected,
  socketError,
  socketReconnecting,
} from '../features/socket/socketSlice';
import { fetchRoom, gameStarting, robotJoined, roomUpdated } from '../features/room/roomSlice';
import {
  gameCompleted,
  gameCancelled,
  gameEventReceived,
  gameStarted,
  gameStateReceived,
  playerPresence,
} from '../features/game/gameSlice';
import { setHand } from '../features/cards/cardSlice';
import { messageReceived } from '../features/chat/chatSlice';
import { notificationReceived } from '../features/notification/notificationSlice';
import { onlineCountUpdated } from '../features/profile/profileSlice';
import { walletUpdated } from '../features/wallet/walletSlice';
import { missionProgress } from '../features/missions/missionsSlice';
import { achievementUnlocked } from '../features/achievements/achievementsSlice';
import { levelUp, xpUpdated } from '../features/level/levelSlice';
import { variantEventReceived } from '../features/rules/rulesSlice';

const GAME_EVENTS = [
  'roundStarted',
  'doubleUpdated',
  'bidUpdated',
  'biddingCompleted',
  'trumpSelected',
  'trumpRevealed',
  'cardPlayed',
  'trickCompleted',
  'scoreUpdated',
  'turnChanged',
  'roundCompleted',
];
/** Namespaced variant events (7th card, jokers, rules). The legacy events above keep working. */
export const VARIANT_EVENTS = [
  'trump:selected',
  'seventh-card:slots',
  'seventh-card:selected',
  'seventh-card:revealed',
  'joker:selected',
  'joker:played',
  'joker:status',
  'game:rules:updated',
  'trick:winner',
  'round:completed',
];
const ROOM_EVENTS = ['roomCreated', 'playerJoined', 'playerLeft', 'roomUpdated', 'roomFull'];

/** Every server->client event name this app handles. */
export const SERVER_EVENTS = [
  'authenticated',
  'authenticationFailed',
  'reconnectState',
  ...ROOM_EVENTS,
  'robotJoined',
  'gameStarting',
  'gameStarted',
  'cardsDistributed',
  ...GAME_EVENTS,
  ...VARIANT_EVENTS,
  'gameCompleted',
  'gameCancelled',
  'playerDisconnected',
  'playerReconnected',
  'playerTimeout',
  'receiveMessage',
  'gameState',
  'notification',
  'onlinePlayersUpdated',
  'walletUpdated',
  'missionProgress',
  'achievementUnlocked',
  'levelUp',
  'xpUpdated',
];

const seatOf = (p) => p?.seat ?? p?.seatIndex;

/** Builds the handler table; exported separately so tests can invoke handlers directly. */
export function buildHandlers(dispatch, getState) {
  const h = {};
  h.authenticated = () => dispatch(socketAuthenticated());
  h.authenticationFailed = (p) => {
    dispatch(socketError(p?.message || 'Authentication failed'));
    toast.error(p?.message || 'Socket authentication failed');
  };
  h.reconnectState = (p) => {
    dispatch(gameStateReceived(p?.state || p?.game || p));
    const room = p?.room;
    if (room?.id) dispatch(roomUpdated(room));
  };
  ROOM_EVENTS.forEach((ev) => {
    h[ev] = (p) => {
      const room = p?.room || (p?.seats ? p : null);
      if (room) dispatch(roomUpdated(room));
      else {
        const cur = getState().room.current;
        if (cur && (!p?.roomId || p.roomId === cur.id)) dispatch(fetchRoom(cur.id));
      }
    };
  });
  h.robotJoined = (p) => {
    if (p?.room) dispatch(roomUpdated(p.room));
    dispatch(robotJoined(p));
    if (p?.gameId) toast.info(`A robot took over seat ${(p.seat ?? 0) + 1}${p?.username ? ` (${p.username})` : ''}`, { toastId: `robot-took-${p.seat}` });
    else toast.info(`A robot player joined${p?.username ? ` (${p.username})` : ''} to fill an empty seat`, { toastId: 'robot-joined' });
  };
  const roomPlayerLeft = h.playerLeft;
  h.playerLeft = (p) => {
    roomPlayerLeft(p);
    const me = getState().auth?.user?.id;
    if (p?.userId && p.userId !== me) toast.warn(`${p.username || 'A player'} left the table`, { toastId: `left-${p.userId}` });
  };
  h.gameCancelled = (p) => {
    dispatch(gameCancelled(p));
    toast.warn('The game was closed because a player left', { toastId: 'game-cancelled' });
  };
  h.gameStarting = (p) => {
    dispatch(gameStarting(p));
    toast.info('Game is starting...', { toastId: 'game-starting' });
  };
  h.gameStarted = (p) => dispatch(gameStarted(p));
  h.cardsDistributed = (p) => {
    const cards = p?.cards || p?.myCards;
    if (Array.isArray(cards)) dispatch(setHand(cards));
  };
  GAME_EVENTS.forEach((ev) => {
    h[ev] = (p) => dispatch(gameEventReceived({ type: ev, data: p || {} }));
  });
  VARIANT_EVENTS.forEach((ev) => {
    h[ev] = (p) => dispatch(variantEventReceived({ type: ev, data: p || {} }));
  });
  h.gameState = (p) => dispatch(gameStateReceived(p?.state || p));
  h.gameCompleted = (p) => {
    dispatch(gameCompleted(p));
    toast.success('Game completed');
  };
  h.playerDisconnected = (p) => {
    dispatch(playerPresence({ seat: seatOf(p), status: 'disconnected' }));
    toast.warn(`${p?.username || 'A player'} disconnected`);
  };
  h.playerReconnected = (p) => {
    dispatch(playerPresence({ seat: seatOf(p), status: 'connected' }));
    toast.success(`${p?.username || 'A player'} reconnected`);
  };
  h.playerTimeout = (p) => {
    dispatch(playerPresence({ seat: seatOf(p), status: 'timeout' }));
    toast.warn(`${p?.username || 'A player'} timed out`);
  };
  h.receiveMessage = (p) => dispatch(messageReceived(p));
  h.notification = (p) => {
    dispatch(notificationReceived(p));
    if (p?.message || p?.title) toast.info(p.title ? `${p.title}: ${p.message || ''}` : p.message);
  };
  h.onlinePlayersUpdated = (p) => dispatch(onlineCountUpdated(p));
  h.walletUpdated = (p) => dispatch(walletUpdated(p));
  h.missionProgress = (p) => dispatch(missionProgress(p));
  h.achievementUnlocked = (p) => {
    dispatch(achievementUnlocked(p));
    toast.success(`Achievement unlocked: ${p?.title || p?.key}${p?.rewardCoins ? ` (+${p.rewardCoins} coins to claim)` : ''}`, { toastId: `ach-unlocked-${p?.key}` });
  };
  h.levelUp = (p) => dispatch(levelUp(p));
  h.xpUpdated = (p) => dispatch(xpUpdated(p));
  return h;
}

/** Requests the latest private state after (re)connecting. */
export function recoverState(getState) {
  const { game, room } = getState();
  const gameId = game.gameId || room.current?.gameId;
  if (gameId) return emitAction('requestState', { gameId }).catch(() => {});
  return Promise.resolve();
}

export function attachSocket(socket, dispatch, getState) {
  const handlers = buildHandlers(dispatch, getState);
  let wasConnected = false;
  socket.on('connect', () => {
    dispatch(socketConnected());
    startHeartbeat();
    const token = socket.auth?.token;
    if (token) socket.emit('authenticate', { token });
    const cur = getState().room.current;
    if (cur?.id) socket.emit('joinRoom', { roomId: cur.id, actionId: `rejoin-${Date.now()}` }, () => {});
    if (wasConnected) toast.success('Reconnected', { toastId: 'reconnected' });
    wasConnected = true;
    recoverState(getState);
  });
  socket.on('disconnect', () => dispatch(socketDisconnected()));
  socket.on('connect_error', (e) => dispatch(socketError(e?.message)));
  if (socket.io && socket.io.on) {
    socket.io.on('reconnect_attempt', (n) => dispatch(socketReconnecting(n)));
  }
  SERVER_EVENTS.forEach((ev) => {
    if (handlers[ev]) socket.on(ev, handlers[ev]);
  });
  return handlers;
}

export function startSocket(token, dispatch, getState) {
  dispatch(socketConnecting());
  const socket = createSocket(token);
  attachSocket(socket, dispatch, getState);
  return socket;
}

export function stopSocket(dispatch) {
  disconnectSocket();
  dispatch(socketDisconnected());
}
