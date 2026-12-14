import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  status: 'disconnected', // disconnected | connecting | connected | reconnecting
  authenticated: false,
  error: null,
  lastConnectedAt: null,
  reconnectAttempts: 0,
};

const socketSlice = createSlice({
  name: 'socket',
  initialState,
  reducers: {
    socketConnecting(state) {
      state.status = 'connecting';
    },
    socketConnected(state) {
      state.status = 'connected';
      state.error = null;
      state.reconnectAttempts = 0;
      state.lastConnectedAt = Date.now();
    },
    socketDisconnected(state) {
      state.status = 'disconnected';
      state.authenticated = false;
    },
    socketReconnecting(state, { payload }) {
      state.status = 'reconnecting';
      state.reconnectAttempts = payload ?? state.reconnectAttempts + 1;
    },
    socketAuthenticated(state) {
      state.authenticated = true;
    },
    socketError(state, { payload }) {
      state.error = payload || 'Connection error';
    },
  },
});

export const { socketConnecting, socketConnected, socketDisconnected, socketReconnecting, socketAuthenticated, socketError } =
  socketSlice.actions;

export const selectConnectionStatus = (s) => s.socket.status;
export const selectSocket = (s) => s.socket;

export default socketSlice.reducer;
