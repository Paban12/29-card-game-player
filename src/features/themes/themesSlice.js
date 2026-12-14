import { createSlice, createSelector } from '@reduxjs/toolkit';
import rewardsApi from '../../api/rewardsApi';
import { thunk } from '../thunkUtil';
import { balanceSet } from '../wallet/walletSlice';
import { DEFAULT_THEME_KEY, FALLBACK_THEMES, findTheme } from '../../utils/themes';

export const fetchThemes = thunk('themes/fetch', () => rewardsApi.themes());
export const buyTheme = thunk('themes/buy', async (key, { dispatch }) => {
  const r = await rewardsApi.buyTheme(key);
  if (typeof r?.balance === 'number') dispatch(balanceSet(r.balance));
  await dispatch(fetchThemes());
  return { key, ...r };
});
export const selectThemeKey = thunk('themes/select', async (key) => {
  const r = await rewardsApi.selectTheme(key);
  return { key, ...r };
});

const initialState = { list: FALLBACK_THEMES.map((t) => ({ ...t, owned: t.access === 'FREE', selected: t.key === DEFAULT_THEME_KEY })), selected: DEFAULT_THEME_KEY, loading: false, busy: null, error: null, loaded: false, level: 1 };

const themesSlice = createSlice({
  name: 'themes',
  initialState,
  reducers: {
    /** Local preview (not persisted) e.g. the PreviewTable switcher. */
    previewTheme(state, { payload }) { state.selected = payload; },
  },
  extraReducers: (b) => {
    b.addCase(fetchThemes.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchThemes.fulfilled, (s, { payload }) => {
        s.loading = false; s.loaded = true;
        if (Array.isArray(payload?.themes)) s.list = payload.themes;
        if (payload?.selected) s.selected = payload.selected;
        if (payload?.level) s.level = payload.level;
      })
      .addCase(fetchThemes.rejected, (s, { payload }) => { s.loading = false; s.error = payload || 'Failed'; });
    b.addCase(buyTheme.pending, (s, { meta }) => { s.busy = meta.arg; s.error = null; })
      .addCase(buyTheme.fulfilled, (s) => { s.busy = null; })
      .addCase(buyTheme.rejected, (s, { payload }) => { s.busy = null; s.error = payload || 'Failed'; });
    b.addCase(selectThemeKey.pending, (s, { meta }) => { s.busy = meta.arg; s.error = null; })
      .addCase(selectThemeKey.fulfilled, (s, { payload }) => {
        s.busy = null; s.selected = payload.key;
        s.list.forEach((t) => { t.selected = t.key === payload.key; });
      })
      .addCase(selectThemeKey.rejected, (s, { payload }) => { s.busy = null; s.error = payload || 'Failed'; });
  },
});

export const { previewTheme } = themesSlice.actions;
export const selectThemes = (s) => s.themes;
export const selectThemeList = (s) => s.themes.list;
export const selectSelectedKey = (s) => s.themes.selected;
export const selectActiveTheme = createSelector([selectThemeList, selectSelectedKey], (list, key) => findTheme(key, list));
export default themesSlice.reducer;
