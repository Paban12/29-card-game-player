import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { emitAction } from '../../socket/socketClient';

export const sendMessage = createAsyncThunk('chat/send', async ({ roomId, gameId, text }, { rejectWithValue }) => {
  try {
    const body = gameId ? { gameId, text } : { roomId, text };
    await emitAction('sendMessage', body);
    return true;
  } catch (e) {
    return rejectWithValue(e.message);
  }
});

const initialState = { messages: [], unread: 0, open: false, error: null };

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    messageReceived(state, { payload }) {
      const id = payload.id || `${payload.userId}-${payload.createdAt || Date.now()}-${payload.text}`;
      if (state.messages.some((m) => m.id === id)) return;
      state.messages.push({ ...payload, id });
      if (state.messages.length > 200) state.messages.shift();
      if (!state.open) state.unread += 1;
    },
    setChatOpen(state, { payload }) {
      state.open = payload;
      if (payload) state.unread = 0;
    },
    clearChat(state) {
      state.messages = [];
      state.unread = 0;
    },
  },
  extraReducers: (b) => {
    b.addCase(sendMessage.rejected, (s, { payload }) => {
      s.error = payload;
    });
  },
});

export const { messageReceived, setChatOpen, clearChat } = chatSlice.actions;
export const selectMessages = (s) => s.chat.messages;
export const selectUnreadChat = (s) => s.chat.unread;

export default chatSlice.reducer;
