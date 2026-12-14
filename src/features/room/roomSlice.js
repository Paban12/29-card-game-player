import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import roomApi from '../../api/roomApi';

const msg = (e) => e?.normalized?.message || e?.message || 'Request failed';
const mk = (name, fn) =>
  createAsyncThunk(`room/${name}`, async (arg, { rejectWithValue, getState }) => {
    try {
      return await fn(arg, getState);
    } catch (e) {
      return rejectWithValue(msg(e));
    }
  });

const unRoom = (r) => r?.room || r;

export const fetchRooms = mk('fetchRooms', async (params) => {
  const res = await roomApi.list(params);
  return { items: res?.data?.items || res?.data || [], meta: res?.meta || null };
});
export const fetchRoom = mk('fetchRoom', async (id) => unRoom(await roomApi.get(id)));
export const createRoom = mk('createRoom', async (body) => unRoom(await roomApi.create(body)));
export const joinRoom = mk('joinRoom', async (id) => unRoom(await roomApi.join(id)));
export const joinRoomByCode = mk('joinRoomByCode', async (code) => unRoom(await roomApi.joinByCode(code)));
export const leaveRoom = mk('leaveRoom', async (id) => {
  await roomApi.leave(id);
  return id;
});
export const setReady = mk('setReady', async ({ id, ready }) => unRoom(await roomApi.ready(id, ready)));
export const startRoom = mk('startRoom', async (id) => roomApi.start(id));

/** Quick play: join the first open QUICK room, otherwise create one. */
export const quickPlay = mk('quickPlay', async () => {
  const res = await roomApi.list({ status: 'WAITING', isPrivate: false, limit: 20 });
  const items = res?.data?.items || res?.data || [];
  const open = items.find((r) => r.mode === 'QUICK' && (r.seats || []).some((s) => !s.userId && !s.isRobot));
  if (open) return unRoom(await roomApi.join(open.id));
  return unRoom(await roomApi.create({ name: 'Quick Play', isPrivate: false, robotsAllowed: true, mode: 'QUICK' }));
});

const initialState = {
  list: [],
  meta: null,
  current: null,
  loading: false,
  listLoading: false,
  error: null,
  robotNotice: null,
  starting: false,
};

const roomSlice = createSlice({
  name: 'room',
  initialState,
  reducers: {
    roomUpdated(state, { payload }) {
      if (!payload || !payload.id) return;
      if (!state.current || state.current.id === payload.id) state.current = payload;
      const i = state.list.findIndex((r) => r.id === payload.id);
      if (i >= 0) state.list[i] = payload;
    },
    robotJoined(state, { payload }) {
      state.robotNotice = { at: Date.now(), seat: payload?.seat ?? null, name: payload?.username || payload?.name || 'Robot' };
    },
    clearRobotNotice(state) {
      state.robotNotice = null;
    },
    gameStarting(state) {
      state.starting = true;
    },
    clearRoom(state) {
      state.current = null;
      state.robotNotice = null;
      state.starting = false;
    },
    clearRoomError(state) {
      state.error = null;
    },
  },
  extraReducers: (b) => {
    const setCurrent = (s, { payload }) => {
      s.loading = false;
      s.current = payload;
    };
    const start = (s) => {
      s.loading = true;
      s.error = null;
    };
    const fail = (s, { payload }) => {
      s.loading = false;
      s.listLoading = false;
      s.error = payload || 'Request failed';
    };
    b.addCase(fetchRooms.pending, (s) => {
      s.listLoading = true;
      s.error = null;
    })
      .addCase(fetchRooms.fulfilled, (s, { payload }) => {
        s.listLoading = false;
        s.list = payload.items;
        s.meta = payload.meta;
      })
      .addCase(fetchRooms.rejected, fail);
    for (const t of [fetchRoom, createRoom, joinRoom, joinRoomByCode, setReady, quickPlay]) {
      b.addCase(t.pending, start).addCase(t.fulfilled, setCurrent).addCase(t.rejected, fail);
    }
    b.addCase(leaveRoom.fulfilled, (s) => {
      s.current = null;
      s.loading = false;
      s.starting = false;
    }).addCase(leaveRoom.rejected, fail);
    b.addCase(startRoom.pending, start)
      .addCase(startRoom.fulfilled, (s) => {
        s.loading = false;
        s.starting = true;
      })
      .addCase(startRoom.rejected, fail);
  },
});

export const { roomUpdated, robotJoined, clearRobotNotice, gameStarting, clearRoom, clearRoomError } = roomSlice.actions;

export const selectRoom = (s) => s.room.current;
export const selectRooms = (s) => s.room.list;
export const selectRoomState = (s) => s.room;

export default roomSlice.reducer;
