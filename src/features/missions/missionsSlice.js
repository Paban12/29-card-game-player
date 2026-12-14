import { createSlice } from '@reduxjs/toolkit';
import missionsApi from '../../api/missionsApi';
import { thunk } from '../thunkUtil';
import { balanceSet } from '../wallet/walletSlice';

export const fetchMissions = thunk('missions/fetch', () => missionsApi.daily());
export const claimMission = thunk('missions/claim', async (id, { dispatch }) => {
  const r = await missionsApi.claim(id);
  if (typeof r?.balance === 'number') dispatch(balanceSet(r.balance));
  dispatch(fetchMissions());
  return r;
});
export const fetchSpin = thunk('missions/fetchSpin', () => missionsApi.spinStatus());
export const doSpin = thunk('missions/spin', async (_, { dispatch }) => {
  const r = await missionsApi.spin();
  if (typeof r?.balance === 'number') dispatch(balanceSet(r.balance));
  return r;
});

const initialState = { daily: null, spin: null, loading: false, claimingId: null, spinning: false, spinResult: null, error: null };

const missionsSlice = createSlice({
  name: 'missions',
  initialState,
  reducers: {
    /** Socket `missionProgress {id,progress,target,completed}` keeps the card live during a game. */
    missionProgress(state, { payload }) {
      const m = state.daily?.missions?.find((x) => x.id === payload?.id);
      if (!m) return;
      m.progress = Math.min(payload.target ?? m.target, payload.progress);
      if (m.progress >= m.target && m.status === 'IN_PROGRESS') m.status = 'COMPLETED';
    },
    clearSpinResult(state) { state.spinResult = null; },
  },
  extraReducers: (b) => {
    b.addCase(fetchMissions.pending, (s) => { s.loading = true; })
      .addCase(fetchMissions.fulfilled, (s, { payload }) => { s.loading = false; s.daily = payload; })
      .addCase(fetchMissions.rejected, (s, { payload }) => { s.loading = false; s.error = payload || 'Failed'; });
    b.addCase(claimMission.pending, (s, { meta }) => { s.claimingId = meta.arg; })
      .addCase(claimMission.fulfilled, (s) => { s.claimingId = null; })
      .addCase(claimMission.rejected, (s) => { s.claimingId = null; });
    b.addCase(fetchSpin.fulfilled, (s, { payload }) => { s.spin = payload; });
    b.addCase(doSpin.pending, (s) => { s.spinning = true; s.error = null; })
      .addCase(doSpin.fulfilled, (s, { payload }) => {
        s.spinning = false;
        s.spinResult = payload?.spun ? payload.reward : null;
        if (payload?.status) s.spin = payload.status;
      })
      .addCase(doSpin.rejected, (s, { payload }) => { s.spinning = false; s.error = payload || 'Failed'; });
  },
});

export const { missionProgress, clearSpinResult } = missionsSlice.actions;
export const selectMissions = (s) => s.missions;
export default missionsSlice.reducer;
