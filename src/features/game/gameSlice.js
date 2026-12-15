import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import gameApi from '../../api/gameApi';
import { normalizeResult } from '../../utils/normalize';

const msg = (e) => e?.normalized?.message || e?.message || 'Request failed';

export const fetchGameState = createAsyncThunk('game/fetchState', async (id, { rejectWithValue }) => {
  try {
    const s = await gameApi.state(id);
    return s?.state || s;
  } catch (e) {
    return rejectWithValue(msg(e));
  }
});
/** Permanently leave a live game (penalty). A 4xx means the seat is already gone, so local state is cleared as well. */
export const leaveGame = createAsyncThunk('game/leave', async (id, { rejectWithValue }) => {
  try {
    const r = await gameApi.leave(id);
    return { gameId: id, ...(r || {}) };
  } catch (e) {
    const st = e?.normalized?.status || 0;
    if (st >= 400 && st < 500 && st !== 401) return { gameId: id, stale: true };
    return rejectWithValue(msg(e));
  }
});
export const fetchGameResult = createAsyncThunk('game/fetchResult', async (id, { rejectWithValue, getState }) => {
  try {
    return normalizeResult(await gameApi.result(id), getState().auth?.user?.id);
  } catch (e) {
    return rejectWithValue(msg(e));
  }
});
export const fetchGameHistory = createAsyncThunk('game/fetchHistory', async (id, { rejectWithValue }) => {
  try {
    const h = await gameApi.history(id);
    return Array.isArray(h) ? h : h?.events || h?.items || [];
  } catch (e) {
    return rejectWithValue(msg(e));
  }
});

/** Trump pair info carried by a round result (bid shown as original -> adjusted). */
export const pairFields = (d) => ({
  hasTrumpPair: !!d.hasTrumpPair,
  pairOwnerTeam: d.pairOwnerTeam ?? null,
  trumpSuit: d.trumpSuit ?? null,
  originalBid: d.originalBid ?? d.bid,
  pairAdjustment: d.pairAdjustment ?? 0,
  adjustedBid: d.adjustedBid ?? d.bid,
});

const initialState = {
  gameId: null,
  data: null,
  loading: false,
  error: null,
  result: null,
  history: [],
  trickResult: null,
  roundResult: null, // last completed round, shown between rounds
  trumpReveal: null,
  shownRound: null, // round whose result panel was already shown (a later gameState must not re-open it)
  hold: null, // server-authoritative event pause { kind, seq, until, info }: round/match result, trump reveal, pair, double, bid won
  presence: {}, // seat -> 'disconnected' | 'timeout'
  lastEvent: null,
  left: null, // id of a game the player just left; late responses for it are ignored
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    gameStateReceived(state, { payload }) {
      if (!payload || !payload.phase) return;
      if (payload.gameId && payload.gameId === state.left) return;
      state.data = payload;
      state.gameId = payload.gameId || state.gameId;
      state.loading = false;
      state.error = null;
      if (payload.result) state.result = normalizeResult(payload.result);
      // joined/reconnected inside a trick-win pause: show the remaining part of the message
      if (!state.trickResult && payload.trickPauseRemainingMs > 150 && payload.lastTrick?.plays?.length) {
        state.trickResult = { winnerSeat: payload.lastTrick.winnerSeat, plays: payload.lastTrick.plays, points: payload.lastTrick.points ?? null, pauseMs: payload.trickPauseRemainingMs, at: Date.now() };
      }
      // joined / reconnected while a round or match result is on hold: show it for the remaining time
      if (payload.lastRoundResult && !state.roundResult && state.shownRound !== (payload.lastRoundResult.round ?? payload.round)) {
        state.shownRound = payload.lastRoundResult.round ?? payload.round;
        state.roundResult = { ...payload.lastRoundResult, round: payload.lastRoundResult.round ?? payload.round, matchScore: payload.matchScore, redBlack: payload.redBlack, matchCompleted: payload.matchStatus === 'COMPLETED', at: Date.now() };
      }
      if (payload.holdRemainingMs > 0 && payload.holdKind) {
        state.hold = { kind: payload.holdKind, seq: payload.holdSeq || 0, info: payload.holdInfo || null, until: Date.now() + payload.holdRemainingMs };
      }
      (payload.players || []).forEach((p) => {
        if (p.connected) delete state.presence[p.seat];
        else state.presence[p.seat] = state.presence[p.seat] || 'disconnected';
      });
    },
    gameStarted(state, { payload }) {
      state.gameId = payload?.gameId || state.gameId;
      state.result = null;
      state.history = [];
    },
    setActiveGame(state, { payload }) {
      if (state.gameId !== payload) {
        if (state.left !== payload) state.left = null;
        state.gameId = payload;
        state.data = null;
        state.result = null;
      }
    },
    /** Generic merge for incremental server events. gameState follows each change and is authoritative. */
    gameEventReceived(state, { payload }) {
      const { type, data = {} } = payload || {};
      state.lastEvent = { type, at: Date.now() };
      const g = state.data;
      if (!g) return;
      switch (type) {
        case 'bidUpdated':
          g.bidding = { ...g.bidding, ...(data.bidding || {}) };
          if (data.seat !== undefined && data.action) {
            const exists = (g.bidding.history || []).some((h) => h.seat === data.seat && h.action === data.action && h.amount === data.amount && data.seq === undefined);
            if (!data.bidding && !exists) g.bidding.history = [...(g.bidding.history || []), { seat: data.seat, action: data.action, amount: data.amount }];
          }
          if (data.currentTurnSeat !== undefined) g.currentTurnSeat = data.currentTurnSeat;
          break;
        case 'biddingCompleted':
          g.phase = data.phase || 'TRUMP_SELECTION';
          if (data.contract) g.contract = data.contract;
          break;
        case 'trumpSelected':
          g.trump = { ...g.trump, selected: true, ...(data.trump || {}) };
          break;
        case 'trumpRevealed':
          g.trump = { ...g.trump, selected: true, revealed: true, suit: data.suit || g.trump?.suit };
          state.trumpReveal = { suit: data.suit || g.trump?.suit, bySeat: data.seat ?? data.bySeat ?? null, at: Date.now() };
          break;
        case 'cardPlayed': {
          const trick = g.currentTrick || { leadSeat: data.seat, plays: [] };
          if (data.seat !== undefined && data.card && !trick.plays.some((p) => p.seat === data.seat)) {
            trick.plays = [...trick.plays, { seat: data.seat, card: data.card }];
            g.currentTrick = trick;
            const pl = (g.players || []).find((p) => p.seat === data.seat);
            if (pl && pl.seat !== g.mySeat && pl.cardCount > 0) pl.cardCount -= 1;
            if (data.seat === g.mySeat) g.myCards = (g.myCards || []).filter((c) => c !== data.card);
          }
          break;
        }
        case 'trickCompleted':
          state.trickResult = { winnerSeat: data.winnerSeat, plays: data.plays || g.currentTrick?.plays || [], points: data.points ?? null, pauseMs: Number.isFinite(data.trickPauseMs) && data.trickPauseMs > 0 ? data.trickPauseMs : null, at: Date.now() };
          break;
        case 'scoreUpdated':
          if (data.scores) g.scores = data.scores;
          if (data.matchScore) g.matchScore = data.matchScore;
          if (data.redBlack) g.redBlack = data.redBlack;
          break;
        case 'doubleUpdated':
          if (data.multiplier) g.multiplier = data.multiplier;
          g.doubling = { ...(g.doubling || {}), state: data.state ?? g.doubling?.state, multiplier: data.multiplier ?? g.doubling?.multiplier };
          if (['DECLINED', 'REDOUBLED', 'LOCKED'].includes(data.state)) {
            g.doubling = { ...g.doubling, canDouble: false, canRedouble: false, canDecline: false, whoCanAct: null };
          }
          break;
        case 'pairDeclared':
          g.pair = { hasTrumpPair: true, pairOwnerTeam: data.pairOwnerTeam, trumpSuit: data.trumpSuit ?? g.pair?.trumpSuit ?? null, originalBid: data.originalBid, pairAdjustment: data.pairAdjustment, adjustedBid: data.adjustedBid, declaredBySeat: data.declaredBySeat };
          g.canDeclarePair = false;
          if (g.contract) g.contract = { ...g.contract, originalBid: data.originalBid, pairAdjustment: data.pairAdjustment, adjustedBid: data.adjustedBid };
          break;
        case 'roundStarted':
          g.pair = null;
          g.canDeclarePair = false;
          g.round = data.round ?? data.roundNumber ?? g.round;
          g.totalRounds = data.totalRounds ?? null;
          if (data.dealerSeat !== undefined) g.dealerSeat = data.dealerSeat;
          g.multiplier = 1;
          g.doubling = { state: 'NONE' };
          state.trickResult = null;
          break;
        case 'roundCompleted': {
          const entry = {
            round: data.round,
            dealerSeat: data.dealerSeat,
            declarerTeam: data.declarerTeam,
            bid: data.bid,
            teamPoints: data.teamPoints,
            success: data.success,
            multiplier: data.multiplier ?? 1,
            gamePointsDelta: data.gamePointsDelta,
            matchScore: data.matchScore,
            redBlack: data.redBlack,
            matchCompleted: !!data.matchCompleted,
            ...pairFields(data),
          };
          g.roundResults = [...(g.roundResults || []).filter((r) => r.round !== entry.round), entry];
          if (data.matchScore) g.matchScore = { ...(g.matchScore || {}), ...data.matchScore };
          if (data.redBlack) g.redBlack = data.redBlack;
          state.roundResult = { ...entry, at: Date.now() };
          state.shownRound = entry.round;
          break;
        }
        case 'turnChanged':
          if (data.seat !== undefined) g.currentTurnSeat = data.seat;
          if (data.currentTurnSeat !== undefined) g.currentTurnSeat = data.currentTurnSeat;
          if (data.turnDeadline !== undefined) g.turnDeadline = data.turnDeadline;
          else if (data.seat !== undefined || data.currentTurnSeat !== undefined) g.turnDeadline = null; // stale deadline of the previous seat; the next gameState brings the new one
          break;
        default:
          break;
      }
    },
    gameCompleted(state, { payload }) {
      const full = payload?.rounds || payload?.matchScore || payload?.winnerTeam !== undefined || payload?.draw !== undefined ? payload : payload?.result || payload;
      state.result = normalizeResult(full) || state.result;
      if (state.data) {
        state.data.phase = 'GAME_COMPLETED';
        state.data.status = 'COMPLETED';
        state.data.matchStatus = 'COMPLETED';
        if (payload?.winnerTeam !== undefined) state.data.winnerTeam = payload.winnerTeam;
        if (payload?.result?.redBlack) state.data.redBlack = payload.result.redBlack;
        if (payload?.matchScore) state.data.matchScore = { ...(state.data.matchScore || {}), ...payload.matchScore };
      }
    },
    clearRoundResult(state) {
      state.roundResult = null;
    },
    playerPresence(state, { payload }) {
      if (payload?.seat === undefined) return;
      if (payload.status === 'connected') delete state.presence[payload.seat];
      else state.presence[payload.seat] = payload.status;
      const p = state.data?.players?.find((x) => x.seat === payload.seat);
      if (p) p.connected = payload.status === 'connected';
    },
    gameCancelled(state, { payload }) {
      if (state.data) state.data.status = 'CANCELLED';
      state.lastEvent = { type: 'gameCancelled', at: Date.now(), reason: payload?.reason || null };
    },
    /** Marker action: the root reducer wipes game, room, card, bidding, trump, score and chat state when it fires. */
    tableLeft(state, { payload }) {
      return { ...initialState, left: payload || state.gameId || null };
    },
    clearTrickResult(state) {
      state.trickResult = null;
    },
    clearTrumpReveal(state) {
      state.trumpReveal = null;
    },
    clearHold(state) {
      state.hold = null;
    },
    resetGame() {
      return initialState;
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchGameState.pending, (s) => {
      s.loading = true;
      s.error = null;
    })
      .addCase(fetchGameState.fulfilled, (s, { payload, meta }) => {
        s.loading = false;
        // a late response for a game the player has since left must not resurrect it
        if (s.left === meta.arg) return;
        if (payload?.phase) {
          s.data = payload;
          s.gameId = payload.gameId || s.gameId;
          if (payload.result) s.result = normalizeResult(payload.result);
        }
      })
      .addCase(fetchGameState.rejected, (s, { payload }) => {
        s.loading = false;
        s.error = payload || 'Failed to load game';
      });
    b.addCase(leaveGame.fulfilled, (s, { payload }) => ({ ...initialState, left: payload?.gameId || s.gameId || null }));
    b.addCase(fetchGameResult.pending, (s) => {
      s.loading = true;
      s.error = null;
    })
      .addCase(fetchGameResult.fulfilled, (s, { payload }) => {
        s.loading = false;
        s.result = normalizeResult(payload?.result || payload);
      })
      .addCase(fetchGameResult.rejected, (s, { payload }) => {
        s.loading = false;
        s.error = payload || 'Failed to load result';
      });
    b.addCase(fetchGameHistory.fulfilled, (s, { payload }) => {
      s.history = payload;
    });
  },
});

export const {
  gameStateReceived,
  gameStarted,
  setActiveGame,
  gameEventReceived,
  gameCompleted,
  playerPresence,
  gameCancelled,
  tableLeft,
  clearTrickResult,
  clearRoundResult,
  clearTrumpReveal,
  clearHold,
  resetGame,
} = gameSlice.actions;

export const selectGameState = (s) => s.game;
export const selectGame = (s) => s.game.data;
export const selectPhase = (s) => s.game.data?.phase || null;
export const selectCurrentTurn = (s) => s.game.data?.currentTurnSeat ?? null;
export const selectMySeat = (s) => s.game.data?.mySeat ?? null;
export const selectIsMyTurn = (s) => {
  const g = s.game.data;
  return !!g && g.currentTurnSeat === g.mySeat;
};
export const selectPlayers = (s) => s.game.data?.players || [];

export default gameSlice.reducer;
