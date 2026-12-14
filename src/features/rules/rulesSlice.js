import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import gameApi from '../../api/gameApi';
import { emitOrRest } from '../../socket/socketClient';
import { gameStateReceived } from '../game/gameSlice';
import { clearSelection, selectCard } from '../cards/cardSlice';

const err = (e) => e?.normalized?.message || e?.message || 'Action failed';

/** 7th card mode: the declarer chooses "Seventh card" as the trump source. */
export const selectSeventhCard = createAsyncThunk('rules/seventhCard', async ({ gameId }, { rejectWithValue }) => {
  try {
    await emitOrRest('seventh-card:select', { gameId }, (b) => gameApi.seventhCard(gameId, b.actionId));
    return true;
  } catch (e) {
    return rejectWithValue(err(e));
  }
});

/** Hidden 7th card: the declarer picks one of 4 face-down slots (the server never sends the mapping). */
export const pickSeventhSlot = createAsyncThunk('rules/seventhPick', async ({ gameId, slot }, { rejectWithValue }) => {
  try {
    await emitOrRest('seventh-card:select', { gameId, slot }, (b) => gameApi.seventhCard(gameId, b.actionId, slot));
    return slot;
  } catch (e) {
    return rejectWithValue(err(e));
  }
});

/** Joker pick: the declarer draws one of the 4 face-down slots. */
export const pickJoker = createAsyncThunk('rules/jokerPick', async ({ gameId, slot }, { rejectWithValue }) => {
  try {
    await emitOrRest('joker:pick', { gameId, slot }, (b) => gameApi.jokerPick(gameId, slot, b.actionId));
    return slot;
  } catch (e) {
    return rejectWithValue(err(e));
  }
});

export const fetchGameRules = createAsyncThunk('rules/fetch', async (gameId, { rejectWithValue }) => {
  try {
    return await gameApi.rules(gameId);
  } catch (e) {
    return rejectWithValue(err(e));
  }
});

const initialState = {
  gameRules: null, // { variant: 'STANDARD'|'SEVENTH_CARD'|'JOKER', seventhCardMode, jokerMode, jokerCount, ... }
  trumpSelection: { selected: false, selectionMode: null },
  seventhCardSelection: { enabled: false, phase: null, slots: 0, canPick: false, pickedSlot: null, selected: false, status: 'NONE', card: null, suit: null, revealed: false, flipping: false },
  jokerSelection: { enabled: false, status: 'NONE', pickedSlot: null, hit: null, canPick: false, joker: null, swappedCard: null },
  jokerStatus: { enabled: false, played: [], inMyHand: 0 },
  currentTrick: null,
  selectedCard: null,
  activePlayer: null,
  roundScore: { A: 0, B: 0 },
  submitting: false,
  error: null,
};

const rulesSlice = createSlice({
  name: 'rules',
  initialState,
  reducers: {
    /** Namespaced variant events (trump:selected, seventh-card:*, joker:*, game:rules:updated ...). gameState stays authoritative. */
    variantEventReceived(state, { payload }) {
      const { type, data = {} } = payload || {};
      switch (type) {
        case 'game:rules:updated':
          state.gameRules = data.rules || state.gameRules;
          break;
        case 'trump:selected':
          state.trumpSelection = { selected: true, selectionMode: data.selectionMode || state.trumpSelection.selectionMode || 'SUIT' };
          break;
        case 'seventh-card:slots':
          state.seventhCardSelection = { ...state.seventhCardSelection, phase: 'PICK', slots: data.slots || 4, canPick: true, deadline: data.deadline || null };
          break;
        case 'seventh-card:selected':
          state.seventhCardSelection.selected = true;
          state.seventhCardSelection.phase = 'DONE';
          state.seventhCardSelection.canPick = false;
          if (data.slot !== undefined) state.seventhCardSelection.pickedSlot = data.slot;
          state.seventhCardSelection.status = data.status || 'HIDDEN';
          if (data.card) {
            state.seventhCardSelection.card = data.card;
            state.seventhCardSelection.suit = data.suit || null;
          }
          break;
        case 'seventh-card:revealed':
          state.seventhCardSelection = { ...state.seventhCardSelection, status: 'REVEALED', revealed: true, card: data.card, suit: data.suit, flipping: true };
          break;
        case 'joker:selected':
          state.jokerSelection = { ...state.jokerSelection, status: 'DONE', pickedSlot: data.slot, hit: data.hit, joker: data.joker ?? state.jokerSelection.joker, swappedCard: data.swappedCard ?? state.jokerSelection.swappedCard };
          break;
        case 'joker:status':
          state.jokerStatus = { ...state.jokerStatus, enabled: data.enabled !== false, played: data.played || state.jokerStatus.played };
          break;
        default:
      }
    },
    endFlip(state) {
      state.seventhCardSelection.flipping = false;
    },
    clearRulesError(state) {
      state.error = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(gameStateReceived, (s, { payload }) => {
      if (!payload?.phase) return;
      if (payload.rules) s.gameRules = payload.rules;
      const t = payload.trump || {};
      s.trumpSelection = { selected: !!t.selected, selectionMode: t.selectionMode || null };
      const sc = payload.seventhCard || {};
      const wasHidden = s.seventhCardSelection.status === 'HIDDEN';
      s.seventhCardSelection = {
        enabled: !!sc.enabled,
        phase: sc.phase || null,
        slots: sc.slots || 0,
        canPick: !!sc.canPick,
        pickedSlot: sc.pickedSlot ?? null,
        selected: !!sc.selected,
        status: sc.status || 'NONE',
        card: sc.card || null,
        suit: sc.suit || null,
        revealed: !!sc.revealed,
        flipping: wasHidden && !!sc.revealed ? true : s.seventhCardSelection.flipping && !!sc.revealed,
      };
      const jp = payload.jokerPick || {};
      s.jokerSelection = {
        enabled: !!jp.enabled,
        status: jp.status || 'NONE',
        pickedSlot: jp.pickedSlot ?? null,
        hit: jp.hit ?? null,
        canPick: !!jp.canPick,
        joker: jp.joker || null,
        swappedCard: jp.swappedCard || null,
      };
      const js = payload.jokerStatus || {};
      s.jokerStatus = { enabled: !!js.enabled, played: js.played || [], inMyHand: js.inMyHand || 0, ...(js.enabled ? { jokerCount: js.jokerCount, jokerPoints: js.jokerPoints, jokerHighest: js.jokerHighest } : {}) };
      s.currentTrick = payload.currentTrick || null;
      s.activePlayer = payload.currentTurnSeat ?? null;
      s.roundScore = { A: payload.scores?.A?.points ?? 0, B: payload.scores?.B?.points ?? 0 };
      s.submitting = false;
    });
    b.addCase(selectCard, (s, { payload }) => {
      s.selectedCard = payload ?? null;
    });
    b.addCase(clearSelection, (s) => {
      s.selectedCard = null;
    });
    for (const t of [selectSeventhCard, pickSeventhSlot, pickJoker]) {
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
    b.addCase(fetchGameRules.fulfilled, (s, { payload }) => {
      s.gameRules = payload;
    });
  },
});

export const { variantEventReceived, endFlip, clearRulesError } = rulesSlice.actions;
export const selectRules = (s) => s.rules;
export default rulesSlice.reducer;
