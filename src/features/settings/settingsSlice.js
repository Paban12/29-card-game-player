import { createSlice } from '@reduxjs/toolkit';
import { getJSON, setJSON } from '../../utils/storage';

const KEY = 'p29_settings';
const initialState = { sound: true, animations: true, showHints: true, onboarded: false, ...getJSON(KEY, {}) };

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    updateSettings(state, { payload }) {
      Object.assign(state, payload);
      setJSON(KEY, { ...state });
    },
  },
});

export const { updateSettings } = settingsSlice.actions;
export const selectSettings = (s) => s.settings;

export default settingsSlice.reducer;
