import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import authApi from '../../api/authApi';
import userApi from '../../api/userApi';
import { clearTokens, getTokens, setTokens } from '../../utils/storage';
import { normalizeError, markSessionActive } from '../../api/axiosInstance';
import { flattenUser } from '../../utils/normalize';

const errMsg = (e) => e?.normalized?.message || normalizeError(e).message;

const persist = (data) => {
  markSessionActive();
  setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
};

export const login = createAsyncThunk('auth/login', async (body, { rejectWithValue }) => {
  try {
    const data = await authApi.login(body);
    persist(data);
    return data;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const register = createAsyncThunk('auth/register', async (body, { rejectWithValue }) => {
  try {
    const data = await authApi.register(body);
    persist(data);
    return data;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const requestOtp = createAsyncThunk('auth/requestOtp', async (mobile, { rejectWithValue }) => {
  try {
    await authApi.requestOtp(mobile);
    return mobile;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const verifyOtp = createAsyncThunk('auth/verifyOtp', async ({ mobile, otp }, { rejectWithValue }) => {
  try {
    const data = await authApi.verifyOtp(mobile, otp);
    persist(data);
    return data;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const forgotPassword = createAsyncThunk('auth/forgotPassword', async (email, { rejectWithValue }) => {
  try {
    await authApi.forgotPassword(email);
    return true;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const bootstrapAuth = createAsyncThunk('auth/bootstrap', async (_, { rejectWithValue }) => {
  try {
    const user = await userApi.me();
    return flattenUser(user?.user || user);
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const logout = createAsyncThunk('auth/logout', async () => {
  const { refreshToken } = getTokens();
  try {
    if (refreshToken) await authApi.logout(refreshToken);
  } catch {
    /* ignore */
  }
  clearTokens();
  return true;
});

const tokens = getTokens();

const initialState = {
  user: null,
  accessToken: tokens.accessToken || null,
  refreshToken: tokens.refreshToken || null,
  status: 'idle', // idle | loading | succeeded | failed
  bootstrapped: !tokens.accessToken,
  otpSent: false,
  resetSent: false,
  error: null,
};

const applyAuth = (state, { payload }) => {
  state.status = 'succeeded';
  state.user = flattenUser(payload.user);
  state.accessToken = payload.accessToken;
  state.refreshToken = payload.refreshToken;
  state.error = null;
  state.bootstrapped = true;
};
const pending = (state) => {
  state.status = 'loading';
  state.error = null;
};
const rejected = (state, { payload, error }) => {
  state.status = 'failed';
  state.error = payload || error?.message || 'Request failed';
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    tokensRefreshed(state, { payload }) {
      state.accessToken = payload.accessToken;
      state.refreshToken = payload.refreshToken;
    },
    forceLogout(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.status = 'idle';
      state.bootstrapped = true;
    },
    userUpdated(state, { payload }) {
      state.user = { ...(state.user || {}), ...flattenUser(payload) };
    },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, pending).addCase(login.fulfilled, applyAuth).addCase(login.rejected, rejected);
    b.addCase(register.pending, pending).addCase(register.fulfilled, applyAuth).addCase(register.rejected, rejected);
    b.addCase(verifyOtp.pending, pending).addCase(verifyOtp.fulfilled, applyAuth).addCase(verifyOtp.rejected, rejected);
    b.addCase(requestOtp.pending, pending)
      .addCase(requestOtp.fulfilled, (s) => {
        s.status = 'succeeded';
        s.otpSent = true;
      })
      .addCase(requestOtp.rejected, rejected);
    b.addCase(forgotPassword.pending, pending)
      .addCase(forgotPassword.fulfilled, (s) => {
        s.status = 'succeeded';
        s.resetSent = true;
      })
      .addCase(forgotPassword.rejected, rejected);
    b.addCase(bootstrapAuth.fulfilled, (s, { payload }) => {
      s.user = payload;
      s.bootstrapped = true;
      // a 401 on startup may have refreshed the tokens: keep the store (and the socket) on the fresh ones
      const t = getTokens();
      s.accessToken = t.accessToken || s.accessToken;
      s.refreshToken = t.refreshToken || s.refreshToken;
    }).addCase(bootstrapAuth.rejected, (s) => {
      s.bootstrapped = true;
      s.accessToken = getTokens().accessToken || null;
      if (!s.accessToken) s.user = null;
    });
    b.addCase(logout.fulfilled, (s) => {
      s.user = null;
      s.accessToken = null;
      s.refreshToken = null;
      s.status = 'idle';
      s.otpSent = false;
    });
  },
});

export const { clearAuthError, tokensRefreshed, forceLogout, userUpdated } = authSlice.actions;

export const selectAuth = (s) => s.auth;
export const selectCurrentUser = (s) => s.auth.user;
export const selectIsAuthenticated = (s) => !!s.auth.accessToken;
export const selectAuthStatus = (s) => s.auth.status;
export const selectAuthError = (s) => s.auth.error;

export default authSlice.reducer;
