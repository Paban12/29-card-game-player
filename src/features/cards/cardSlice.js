import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import gameApi from '../../api/gameApi';
import { emitOrRest } from '../../socket/socketClient';
import { gameStateReceived, gameEventReceived } from '../game/gameSlice';
import { sortHand } from '../../utils/cards';

export const playCard = createAsyncThunk('cards/playCard', async ({ gameId, card }, { rejectWithValue }) => {
  try {
    await emitOrRest('playCard', { gameId, card }, (b) => gameApi.playCard(gameId, card, b.actionId));
    return card;
  } catch (e) {
    return rejectWithValue(e?.normalized?.message || e.message || 'Could not play card');
  }
});

const initialState = { hand: [], legalCards: [], selected: null, playing: false, error: null };

const cardSlice = createSlice({
  name: 'cards',
  initialState,
  reducers: {
    setHand(state, { payload }) {
      state.hand = sortHand(payload || []);
    },
    selectCard(state, { payload }) {
      state.selected = state.selected === payload ? null : payload;
    },
    clearSelection(state) {
      state.selected = null;
    },
    clearCardError(state) {
      state.error = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(gameStateReceived, (s, { payload }) => {
      if (!payload?.phase) return;
      s.hand = sortHand(payload.myCards || []);
      s.legalCards = payload.legalCards || [];
      if (s.selected && !s.hand.includes(s.selected)) s.selected = null;
      s.playing = false;
    });
    b.addCase(gameEventReceived, (s, { payload }) => {
      if (payload?.type === 'cardPlayed' && payload.data?.card) {
        s.hand = s.hand.filter((c) => c !== payload.data.card);
      }
      if (payload?.type === 'turnChanged') s.legalCards = payload.data?.legalCards || [];
    });
    b.addCase(playCard.pending, (s) => {
      s.playing = true;
      s.error = null;
    })
      .addCase(playCard.fulfilled, (s) => {
        s.playing = false;
        s.selected = null;
      })
      .addCase(playCard.rejected, (s, { payload }) => {
        s.playing = false;
        s.error = payload;
      });
  },
});

export const { setHand, selectCard, clearSelection, clearCardError } = cardSlice.actions;
export const selectPlayerCards = (s) => s.cards.hand;
export const selectLegalCards = (s) => s.cards.legalCards;
export const selectSelectedCard = (s) => s.cards.selected;

export default cardSlice.reducer;
