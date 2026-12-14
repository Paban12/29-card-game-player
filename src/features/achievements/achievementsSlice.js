import { createSlice, createSelector } from '@reduxjs/toolkit';
import rewardsApi from '../../api/rewardsApi';
import { thunk } from '../thunkUtil';
import { balanceSet } from '../wallet/walletSlice';

export const fetchAchievements = thunk('achievements/fetch', () => rewardsApi.achievements());
export const claimAchievement = thunk('achievements/claim', async (key, { dispatch }) => {
  const r = await rewardsApi.claimAchievement(key);
  if (typeof r?.balance === 'number') dispatch(balanceSet(r.balance));
  return { key, ...r };
});

const initialState = { items: [], loading: false, error: null, claiming: {}, loaded: false, unlockedKeys: [] };

const achievementsSlice = createSlice({
  name: 'achievements',
  initialState,
  reducers: {
    /** Socket `achievementUnlocked {key,title,rewardCoins}` */
    achievementUnlocked(state, { payload }) {
      const it = state.items.find((i) => i.key === payload?.key);
      if (it && it.status !== 'CLAIMED') { it.status = 'COMPLETED'; it.progress = it.target; it.percent = 100; }
      if (payload?.key && !state.unlockedKeys.includes(payload.key)) state.unlockedKeys.push(payload.key);
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchAchievements.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchAchievements.fulfilled, (s, { payload }) => { s.loading = false; s.loaded = true; s.items = Array.isArray(payload) ? payload : []; })
      .addCase(fetchAchievements.rejected, (s, { payload }) => { s.loading = false; s.error = payload || 'Failed'; });
    b.addCase(claimAchievement.pending, (s, { meta }) => { s.claiming[meta.arg] = true; })
      .addCase(claimAchievement.fulfilled, (s, { payload }) => {
        delete s.claiming[payload.key];
        const it = s.items.find((i) => i.key === payload.key);
        if (it) { it.status = 'CLAIMED'; it.claimedAt = it.claimedAt || new Date().toISOString(); }
      })
      .addCase(claimAchievement.rejected, (s, { meta, payload }) => { delete s.claiming[meta.arg]; s.error = payload || 'Failed'; });
  },
});

export const { achievementUnlocked } = achievementsSlice.actions;
export const selectAchievements = (s) => s.achievements;
export const selectAchievementItems = (s) => s.achievements.items;
export const selectClaimableCount = (s) => s.achievements.items.filter((i) => i.status === 'COMPLETED').length;
export const selectAchievementsByCategory = createSelector(selectAchievementItems, (items) => {
  const groups = {};
  items.forEach((i) => { (groups[i.category] = groups[i.category] || []).push(i); });
  return groups;
});
export default achievementsSlice.reducer;
