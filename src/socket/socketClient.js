import { io } from 'socket.io-client';
import { v4 as uuid } from 'uuid';

export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || `${window.location.protocol}//${window.location.hostname}:4000`;

let socket = null;
let heartbeat = null;

export function getSocket() {
  return socket;
}

export function isConnected() {
  return !!socket && socket.connected;
}

export function createSocket(token) {
  disconnectSocket();
  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });
  return socket;
}

export function startHeartbeat(ms = 15000) {
  stopHeartbeat();
  heartbeat = setInterval(() => {
    if (socket && socket.connected) socket.emit('heartbeat', { ts: Date.now() });
  }, ms);
}

export function stopHeartbeat() {
  if (heartbeat) clearInterval(heartbeat);
  heartbeat = null;
}

export function disconnectSocket() {
  stopHeartbeat();
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
}

/** Emits an action with a fresh actionId and resolves with ack data. */
export function emitAction(event, payload = {}, timeout = 8000) {
  return new Promise((resolve, reject) => {
    if (!socket || !socket.connected) {
      reject(new Error('NOT_CONNECTED'));
      return;
    }
    const body = { ...payload, actionId: payload.actionId || uuid() };
    let done = false;
    const timer = setTimeout(() => {
      if (!done) {
        done = true;
        reject(new Error('Server did not respond in time'));
      }
    }, timeout);
    socket.emit(event, body, (ack) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (ack && ack.success === false) reject(new Error(ack.message || 'Action failed'));
      else resolve(ack && ack.data !== undefined ? ack.data : ack);
    });
  });
}

/** Prefer the socket; fall back to REST when the socket is down. The same actionId is used for both. */
export async function emitOrRest(event, payload, restFn) {
  const actionId = payload.actionId || uuid();
  const body = { ...payload, actionId };
  if (isConnected()) {
    try {
      return await emitAction(event, body);
    } catch (e) {
      if (e.message !== 'NOT_CONNECTED' && e.message !== 'Server did not respond in time') throw e;
    }
  }
  return restFn(body);
}
