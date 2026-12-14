import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import gameApi from '../../api/gameApi';
import { emitOrRest } from '../../socket/socketClient';
import { gameStateReceived, gameEventReceived } from '../game/gameSlice';

const err = (e) => e?.normalized?.message || e?.message || 'Double action failed';

const make = (type, event, rest) =>
  createAsyncThunk(type, async ({ gameId }, { rejectWithValue }) => {
    try {
      await emitOrRest(event, { gameId }, (b) => rest(gameId, b.actionId));
      return true;
    } catch (e) {
      return rejectWithValue(err(e));
    }
  });

export const doubleGame = make('doubling/double', 'doubleGame', gameApi.double);
export const redoubleGame = make('doubling/redouble', 'redoubleGame', gameApi.redouble);
export const declineDouble = make('doubling/decline', 'declineDouble', gameApi.declineDouble);

const initialState = {
  state: 'NONE', // NONE | OPEN | DOUBLED | REDOUBLED | DECLINED | LOCKED
  whoCanAct: null, // OPPONENTS | DECLARER_TEAM | null
  canDouble: false,
  canRedouble: false,
  canDecline: false,
  deadline: null,
  multiplier: 1,
  submitting: false,
  error: null,
};

const doublingSlice = createSlice({
  name: 'doubling',
  initialState,
  reducers: {
    clearDoublingError(state) {
      state.error = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(gameStateReceived, (s, { payload }) => {
      if (!payload?.phase) return;
      const d = payload.doubling || {};
      s.state = d.state || 'NONE';
      s.whoCanAct = d.whoCanAct ?? null;
      s.canDouble = !!d.canDouble;
      s.canRedouble = !!d.canRedouble;
      s.canDecline = !!d.canDecline;
      s.deadline = d.deadline ?? null;
      s.multiplier = payload.multiplier ?? d.multiplier ?? 1;
      s.submitting = false;
    });
    b.addCase(gameEventReceived, (s, { payload }) => {
      const { type, data = {} } = payload || {};
      if (type === 'doubleUpdated') {
        if (data.state) s.state = data.state;
        if (data.multiplier) s.multiplier = data.multiplier;
        if (data.state === 'LOCKED' || data.state === 'DECLINED' || data.state === 'REDOUBLED') {
          s.canDouble = false;
          s.canRedouble = false;
          s.canDecline = false;
          s.whoCanAct = null;
        }
        s.submitting = false;
      }
      if (type === 'roundStarted') Object.assign(s, initialState);
    });
    for (const t of [doubleGame, redoubleGame, declineDouble]) {
      b.addCase(t.pending, (s) => {
        s.submitting = true;
        s.error = null;
      })
        .addCase(t.fulfilled, (s) => {
          s.submitting = false;
        })
        .addCase(t.rejected, (s, { payload }) => {
          s.submitting = false;
          s.error = payload;
        });
    }
  },
});

export const { clearDoublingError } = doublingSlice.actions;
export const selectDoubling = (s) => s.doubling;

export default doublingSlice.reducer;
