import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import notificationApi from '../../api/notificationApi';
import { normalizeNotification } from '../../utils/normalize';

export const fetchNotifications = createAsyncThunk('notification/fetch', async (_, { rejectWithValue }) => {
  try {
    const r = await notificationApi.list();
    return (Array.isArray(r) ? r : r?.items || r?.notifications || []).map(normalizeNotification);
  } catch (e) {
    return rejectWithValue(e?.normalized?.message || e.message);
  }
});
export const markNotificationRead = createAsyncThunk('notification/read', async (id, { rejectWithValue }) => {
  try {
    await notificationApi.read(id);
    return id;
  } catch (e) {
    return rejectWithValue(e?.normalized?.message || e.message);
  }
});

/** Claim the coins attached to an admin broadcast (the server pays once only). */
export const claimNotificationReward = createAsyncThunk('notification/claim', async (id, { rejectWithValue }) => {
  try {
    const r = await notificationApi.claim(id);
    return { id, ...r };
  } catch (e) {
    return rejectWithValue(e?.normalized?.message || e.message);
  }
});

const initialState = { items: [], loading: false, error: null };

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    notificationReceived(state, { payload }) {
      if (!payload) return;
      const id = (payload.notification || payload).id || `local-${Date.now()}`;
      if (state.items.some((n) => n.id === id)) return;
      const n = normalizeNotification(payload.notification || payload);
      state.items.unshift({ read: false, createdAt: new Date().toISOString(), ...n, id });
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchNotifications.pending, (s) => {
      s.loading = true;
      s.error = null;
    })
      .addCase(fetchNotifications.fulfilled, (s, { payload }) => {
        s.loading = false;
        s.items = payload;
      })
      .addCase(fetchNotifications.rejected, (s, { payload }) => {
        s.loading = false;
        s.error = payload || 'Failed to load';
      });
    b.addCase(claimNotificationReward.fulfilled, (s, { payload }) => {
      const n = s.items.find((x) => x.id === payload.id);
      if (n) { n.read = true; n.data = { ...(n.data || {}), claimedAt: n.data?.claimedAt || new Date().toISOString() }; }
    });
    b.addCase(markNotificationRead.fulfilled, (s, { payload }) => {
      const n = s.items.find((x) => x.id === payload);
      if (n) n.read = true;
    });
  },
});

export const { notificationReceived } = notificationSlice.actions;
export const selectNotifications = (s) => s.notification.items;
export const selectUnreadCount = (s) => s.notification.items.filter((n) => !n.read).length;

export default notificationSlice.reducer;
