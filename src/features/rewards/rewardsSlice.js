import { createSlice } from '@reduxjs/toolkit';
import rewardsApi from '../../api/rewardsApi';
import { thunk } from '../thunkUtil';
import { balanceSet } from '../wallet/walletSlice';

export const fetchDaily = thunk('rewards/fetchDaily', () => rewardsApi.daily());
export const claimDaily = thunk('rewards/claimDaily', async (_, { dispatch }) => {
  const r = await rewardsApi.claimDaily();
  if (typeof r?.balance === 'number') dispatch(balanceSet(r.balance));
  return r;
});

const initialState = { status: null, loading: false, claiming: false, error: null, claimResult: null, modalOpen: false, dismissed: false };

const rewardsSlice = createSlice({
  name: 'rewards',
  initialState,
  reducers: {
    openDailyModal(state) { state.modalOpen = true; },
    closeDailyModal(state) { state.modalOpen = false; state.dismissed = true; state.claimResult = null; },
  },
  extraReducers: (b) => {
    b.addCase(fetchDaily.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchDaily.fulfilled, (s, { payload }) => {
        s.loading = false;
        s.status = payload;
        if (payload?.canClaim && !s.dismissed) s.modalOpen = true;
      })
      .addCase(fetchDaily.rejected, (s, { payload }) => { s.loading = false; s.error = payload || 'Failed'; });
    b.addCase(claimDaily.pending, (s) => { s.claiming = true; s.error = null; })
      .addCase(claimDaily.fulfilled, (s, { payload }) => {
        s.claiming = false;
        s.claimResult = payload;
        if (payload?.status) s.status = payload.status;
      })
      .addCase(claimDaily.rejected, (s, { payload }) => { s.claiming = false; s.error = payload || 'Failed'; });
  },
});

export const { openDailyModal, closeDailyModal } = rewardsSlice.actions;
export const selectRewards = (s) => s.rewards;
export const selectDailyStatus = (s) => s.rewards.status;
export const selectCanClaimDaily = (s) => !!s.rewards.status?.canClaim;
export default rewardsSlice.reducer;
