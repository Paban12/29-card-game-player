import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import gameApi from '../../api/gameApi';
import { emitOrRest, emitAction } from '../../socket/socketClient';
import { gameStateReceived, gameEventReceived } from '../game/gameSlice';

const err = (e) => e?.normalized?.message || e?.message || 'Trump action failed';

export const selectTrump = createAsyncThunk('trump/select', async ({ gameId, suit }, { rejectWithValue }) => {
  try {
    await emitOrRest('selectTrump', { gameId, suit }, (b) => gameApi.trump(gameId, suit, b.actionId));
    return suit;
  } catch (e) {
    return rejectWithValue(err(e));
  }
});
export const revealTrump = createAsyncThunk('trump/reveal', async ({ gameId }, { rejectWithValue }) => {
  try {
    await emitAction('revealTrump', { gameId });
    return true;
  } catch (e) {
    return rejectWithValue(err(e));
  }
});

/** Declare the trump King & Queen pair (the server re-checks hand, trump suit and team). */
export const declarePair = createAsyncThunk('trump/declarePair', async ({ gameId }, { rejectWithValue }) => {
  try {
    await emitOrRest('pair:declare', { gameId }, (b) => gameApi.declarePair(gameId, b.actionId));
    return true;
  } catch (e) {
    return rejectWithValue(err(e));
  }
});

const initialState = { selected: false, suit: null, revealed: false, declarerSeat: null, submitting: false, error: null };

const trumpSlice = createSlice({
  name: 'trump',
  initialState,
  reducers: {
    clearTrumpError(state) {
      state.error = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(gameStateReceived, (s, { payload }) => {
      if (!payload?.phase) return;
      const t = payload.trump || {};
      s.selected = !!t.selected;
      s.suit = t.suit || null;
      s.revealed = !!t.revealed;
      s.declarerSeat = t.declarerSeat ?? null;
      s.submitting = false;
    });
    b.addCase(gameEventReceived, (s, { payload }) => {
      if (payload?.type === 'trumpSelected') s.selected = true;
      if (payload?.type === 'trumpRevealed') {
        s.selected = true;
        s.revealed = true;
        if (payload.data?.suit) s.suit = payload.data.suit;
      }
    });
    for (const t of [selectTrump, revealTrump]) {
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

export const { clearTrumpError } = trumpSlice.actions;
export const selectTrumpState = (s) => s.trump;
export const selectTrumpSuit = (s) => s.trump.suit;

export default trumpSlice.reducer;
