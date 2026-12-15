import { createSlice } from '@reduxjs/toolkit';

/** Server maintenance state, set from a 503 { code: 'MAINTENANCE' } reply or the `maintenance:started` socket event. */
const slice = createSlice({
  name: 'maintenance',
  initialState: { active: false, message: '', endsAt: null, bypass: false },
  reducers: {
    maintenanceStarted(state, { payload }) {
      state.active = true;
      state.bypass = false; // a fresh MAINTENANCE reply always brings the screen back
      state.message = payload?.message || '';
      state.endsAt = payload?.endsAt || null;
    },
    maintenanceEnded(state) {
      state.active = false;
      state.bypass = false;
      state.message = '';
      state.endsAt = null;
    },
    /** Lets an allow-listed tester reach the sign-in page while maintenance is on. */
    maintenanceBypass(state) {
      state.bypass = true;
    },
  },
});

export const { maintenanceStarted, maintenanceEnded, maintenanceBypass } = slice.actions;
export const selectMaintenance = (s) => s.maintenance;
export default slice.reducer;