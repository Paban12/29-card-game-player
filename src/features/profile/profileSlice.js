import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import userApi from '../../api/userApi';
import { userUpdated } from '../auth/authSlice';
import { normalizeHistoryRow, normalizeLeaderRow, normalizeStats } from '../../utils/normalize';

const msg = (e) => e?.normalized?.message || e?.message || 'Request failed';

const mk = (name, fn) =>
  createAsyncThunk(`profile/${name}`, async (arg, { rejectWithValue, dispatch }) => {
    try {
      return await fn(arg, dispatch);
    } catch (e) {
      return rejectWithValue(msg(e));
    }
  });

export const fetchStats = mk('fetchStats', () => userApi.stats());
export const fetchHistory = mk('fetchHistory', (params) => userApi.history(params));
export const fetchLeaderboard = mk('fetchLeaderboard', (params) => userApi.leaderboard(params));
export const fetchFriends = mk('fetchFriends', () => userApi.friends());
export const addFriend = mk('addFriend', (userId) => userApi.addFriend(userId));
export const fetchOnlineCount = mk('fetchOnlineCount', async () => {
  const r = await userApi.onlineCount();
  return r?.data?.online ?? r?.data?.count ?? r?.online ?? r?.count ?? 0;
});
export const updateProfile = mk('updateProfile', async (body, dispatch) => {
  const u = await userApi.update(body);
  const user = u?.user || u;
  dispatch(userUpdated(user));
  return user;
});

const initialState = {
  stats: null,
  history: [],
  leaderboard: [],
  friends: [],
  onlineCount: 0,
  loading: false,
  error: null,
  loaded: { stats: false, history: false, leaderboard: false, friends: false },
};

const asList = (p) => (Array.isArray(p) ? p : p?.items || p?.rows || p?.data || []);

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    onlineCountUpdated(state, { payload }) {
      state.onlineCount = typeof payload === 'number' ? payload : payload?.count ?? state.onlineCount;
    },
  },
  extraReducers: (b) => {
    const start = (s) => {
      s.loading = true;
      s.error = null;
    };
    const fail = (s, { payload }) => {
      s.loading = false;
      s.error = payload || 'Failed';
    };
    b.addCase(fetchStats.pending, start)
      .addCase(fetchStats.fulfilled, (s, { payload }) => {
        s.loading = false;
        s.stats = normalizeStats(payload);
        s.loaded.stats = true;
      })
      .addCase(fetchStats.rejected, fail);
    b.addCase(fetchHistory.pending, start)
      .addCase(fetchHistory.fulfilled, (s, { payload }) => {
        s.loading = false;
        s.history = asList(payload).map(normalizeHistoryRow);
        s.loaded.history = true;
      })
      .addCase(fetchHistory.rejected, fail);
    b.addCase(fetchLeaderboard.pending, start)
      .addCase(fetchLeaderboard.fulfilled, (s, { payload }) => {
        s.loading = false;
        s.leaderboard = asList(payload).map(normalizeLeaderRow);
        s.loaded.leaderboard = true;
      })
      .addCase(fetchLeaderboard.rejected, fail);
    b.addCase(fetchFriends.pending, start)
      .addCase(fetchFriends.fulfilled, (s, { payload }) => {
        s.loading = false;
        s.friends = asList(payload);
        s.loaded.friends = true;
      })
      .addCase(fetchFriends.rejected, fail);
    b.addCase(addFriend.rejected, fail);
    b.addCase(fetchOnlineCount.fulfilled, (s, { payload }) => {
      s.onlineCount = Number(payload) || 0;
    });
    b.addCase(updateProfile.pending, start)
      .addCase(updateProfile.fulfilled, (s) => {
        s.loading = false;
      })
      .addCase(updateProfile.rejected, fail);
  },
});

export const { onlineCountUpdated } = profileSlice.actions;
export const selectProfile = (s) => s.profile;
export const selectStats = (s) => s.profile.stats;
export const selectOnlineCount = (s) => s.profile.onlineCount;

export default profileSlice.reducer;
