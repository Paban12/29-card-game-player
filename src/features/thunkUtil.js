import { createAsyncThunk } from '@reduxjs/toolkit';

export const errMsg = (e) => e?.normalized?.message || e?.message || 'Request failed';

/** createAsyncThunk wrapper that rejects with a readable message. */
export const thunk = (type, fn) =>
  createAsyncThunk(type, async (arg, { rejectWithValue, dispatch, getState }) => {
    try {
      return await fn(arg, { dispatch, getState });
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  });
