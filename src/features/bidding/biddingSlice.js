import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import gameApi from '../../api/gameApi';
import { emitOrRest } from '../../socket/socketClient';
import { gameStateReceived, gameEventReceived } from '../game/gameSlice';

const err = (e) => e?.normalized?.message || e?.message || 'Bid failed';

export const placeBid = createAsyncThunk('bidding/placeBid', async ({ gameId, amount }, { rejectWithValue }) => {
  try {
    await emitOrRest('placeBid', { gameId, amount }, (b) => gameApi.bid(gameId, amount, b.actionId));
    return amount;
  } catch (e) {
    return rejectWithValue(err(e));
  }
});
export const passBid = createAsyncThunk('bidding/passBid', async ({ gameId }, { rejectWithValue }) => {
  try {
    await emitOrRest('passBid', { gameId }, (b) => gameApi.pass(gameId, b.actionId));
    return true;
  } catch (e) {
    return rejectWithValue(err(e));
  }
});

const initialState = {
  currentBid: null,
  currentBidderSeat: null,
  highestBidderSeat: null,
  history: [],
  minBid: 16,
  maxBid: 29,
  submitting: false,
  error: null,
};

const apply = (s, b) => {
  if (!b) return;
  s.currentBid = b.currentBid ?? null;
  s.currentBidderSeat = b.currentBidderSeat ?? null;
  s.highestBidderSeat = b.highestBidderSeat ?? null;
  s.history = b.history || [];
  s.minBid = b.minBid ?? s.minBid;
  s.maxBid = b.maxBid ?? s.maxBid;
};

const biddingSlice = createSlice({
  name: 'bidding',
  initialState,
  reducers: {
    clearBidError(state) {
      state.error = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(gameStateReceived, (s, { payload }) => {
      apply(s, payload?.bidding);
      s.submitting = false;
    });
    b.addCase(gameEventReceived, (s, { payload }) => {
      if (payload?.type === 'bidUpdated' && payload.data?.bidding) apply(s, payload.data.bidding);
    });
    for (const t of [placeBid, passBid]) {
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

export const { clearBidError } = biddingSlice.actions;
export const selectBidding = (s) => s.bidding;
export const selectCurrentBid = (s) => s.bidding.currentBid;

export default biddingSlice.reducer;
