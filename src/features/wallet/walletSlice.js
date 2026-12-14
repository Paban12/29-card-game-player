import { createSlice } from '@reduxjs/toolkit';
import rewardsApi from '../../api/rewardsApi';
import { thunk } from '../thunkUtil';

export const fetchWallet = thunk('wallet/fetch', () => rewardsApi.wallet());
export const fetchTransactions = thunk('wallet/transactions', async (page = 1) => {
  const r = await rewardsApi.transactions({ page, limit: 20 });
  return { items: r?.data || [], meta: r?.meta || { page, total: 0, limit: 20 }, page };
});

const initialState = {
  balance: null, totalEarned: 0, totalSpent: 0, loading: false, error: null,
  transactions: [], page: 1, total: 0, limit: 20, txLoading: false, lastDelta: null,
};

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    /** Socket `walletUpdated {balance,delta,type}` */
    walletUpdated(state, { payload }) {
      if (typeof payload?.balance === 'number') state.balance = payload.balance;
      state.lastDelta = { delta: payload?.delta ?? 0, type: payload?.type || null, at: Date.now() };
    },
    balanceSet(state, { payload }) {
      if (typeof payload === 'number') state.balance = payload;
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchWallet.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchWallet.fulfilled, (s, { payload }) => {
        s.loading = false;
        s.balance = payload?.balance ?? s.balance ?? 0;
        s.totalEarned = payload?.totalEarned ?? 0;
        s.totalSpent = payload?.totalSpent ?? 0;
      })
      .addCase(fetchWallet.rejected, (s, { payload }) => { s.loading = false; s.error = payload || 'Failed'; });
    b.addCase(fetchTransactions.pending, (s) => { s.txLoading = true; })
      .addCase(fetchTransactions.fulfilled, (s, { payload }) => {
        s.txLoading = false;
        s.transactions = payload.page > 1 ? [...s.transactions, ...payload.items] : payload.items;
        s.page = payload.page;
        s.total = payload.meta?.total ?? payload.items.length;
        s.limit = payload.meta?.limit ?? 20;
      })
      .addCase(fetchTransactions.rejected, (s, { payload }) => { s.txLoading = false; s.error = payload || 'Failed'; });
  },
});

export const { walletUpdated, balanceSet } = walletSlice.actions;
export const selectWallet = (s) => s.wallet;
export const selectBalance = (s) => s.wallet.balance;
export const selectTransactions = (s) => s.wallet.transactions;
export const selectHasMoreTransactions = (s) => s.wallet.transactions.length < s.wallet.total;
export default walletSlice.reducer;
