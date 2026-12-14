import { createSlice, createSelector } from '@reduxjs/toolkit';
import storeApi from '../../api/storeApi';
import { thunk } from '../thunkUtil';
import { balanceSet } from '../wallet/walletSlice';
import { fetchThemes } from '../themes/themesSlice';
import { DEFAULT_BACK, DEFAULT_FACE, DEFAULT_SUITS } from '../../utils/cosmetics';

export const fetchStore = thunk('store/fetch', () => storeApi.list());
export const buyItem = thunk('store/buy', async (key, { dispatch }) => {
  const r = await storeApi.buy(key);
  if (typeof r?.balance === 'number') dispatch(balanceSet(r.balance));
  await dispatch(fetchStore());
  if (r?.type === 'TABLE_THEME') dispatch(fetchThemes());
  return { key, ...r };
});
export const equipItem = thunk('store/equip', async (key, { dispatch }) => {
  const r = await storeApi.equip(key);
  await dispatch(fetchStore());
  if (r?.type === 'TABLE_THEME') dispatch(fetchThemes());
  return { key, ...r };
});

export const DEFAULT_SELECTED = { CARD_BACK: DEFAULT_BACK, CARD_FACE: DEFAULT_FACE, SUIT_COLORS: DEFAULT_SUITS, TABLE_THEME: 'classic-green' };
const initialState = { items: [], selected: DEFAULT_SELECTED, balance: null, level: 1, loading: false, loaded: false, busy: null, error: null, lastPurchase: null };

const storeSlice = createSlice({
  name: 'store',
  initialState,
  reducers: {
    clearPurchase(state) { state.lastPurchase = null; },
    clearStoreError(state) { state.error = null; },
  },
  extraReducers: (b) => {
    b.addCase(fetchStore.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchStore.fulfilled, (s, { payload }) => {
        s.loading = false; s.loaded = true;
        if (Array.isArray(payload?.items)) s.items = payload.items;
        if (payload?.selected) s.selected = { ...DEFAULT_SELECTED, ...payload.selected };
        if (typeof payload?.balance === 'number') s.balance = payload.balance;
        if (payload?.level) s.level = payload.level;
      })
      .addCase(fetchStore.rejected, (s, { payload }) => { s.loading = false; s.error = payload || 'Failed'; });
    b.addCase(buyItem.pending, (s, { meta }) => { s.busy = meta.arg; s.error = null; })
      .addCase(buyItem.fulfilled, (s, { payload }) => { s.busy = null; if (payload?.purchased) s.lastPurchase = { key: payload.key, at: Date.now() }; })
      .addCase(buyItem.rejected, (s, { payload }) => { s.busy = null; s.error = payload || 'Failed'; });
    b.addCase(equipItem.pending, (s, { meta }) => { s.busy = meta.arg; s.error = null; })
      .addCase(equipItem.fulfilled, (s) => { s.busy = null; })
      .addCase(equipItem.rejected, (s, { payload }) => { s.busy = null; s.error = payload || 'Failed'; });
  },
});

export const { clearPurchase, clearStoreError } = storeSlice.actions;
export const selectStore = (s) => s.store;
export const selectEquipped = (s) => s.store.selected;
export const selectStoreItems = (s) => s.store.items;
export const selectItemsOfType = (type) => createSelector([selectStoreItems], (items) => items.filter((i) => i.type === type));
export default storeSlice.reducer;
