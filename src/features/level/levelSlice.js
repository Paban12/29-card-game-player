import { createSlice } from '@reduxjs/toolkit';
import rewardsApi from '../../api/rewardsApi';
import { thunk } from '../thunkUtil';
import { levelInfo } from '../../utils/themes';

export const fetchLevel = thunk('level/fetch', () => rewardsApi.level());

const initialState = { ...levelInfo(0, 1), loaded: false, celebration: null };

const levelSlice = createSlice({
  name: 'level',
  initialState,
  reducers: {
    /** Socket `xpUpdated {xp,level,delta}` */
    xpUpdated(state, { payload }) {
      if (typeof payload?.xp === 'number') Object.assign(state, levelInfo(payload.xp, payload.level));
    },
    /** Socket `levelUp {level,reward}` queues the celebration modal. */
    levelUp(state, { payload }) {
      state.celebration = { level: payload?.level, reward: payload?.reward || 0 };
      if (payload?.level && payload.level > state.level) Object.assign(state, levelInfo(Math.max(state.xp, levelInfo(0, payload.level).xpFloor), payload.level));
    },
    dismissLevelUp(state) { state.celebration = null; },
  },
  extraReducers: (b) => {
    b.addCase(fetchLevel.fulfilled, (s, { payload }) => { if (payload) Object.assign(s, payload, { loaded: true }); });
  },
});

export const { xpUpdated, levelUp, dismissLevelUp } = levelSlice.actions;
export const selectLevel = (s) => s.level;
export const selectCelebration = (s) => s.level.celebration;
export default levelSlice.reducer;
