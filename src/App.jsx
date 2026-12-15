import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { toast } from 'react-toastify';
import { configureApi, SESSION_EXPIRED_MESSAGE } from './api/axiosInstance';
import { bootstrapAuth, forceLogout, selectAuth, tokensRefreshed } from './features/auth/authSlice';
import { fetchNotifications } from './features/notification/notificationSlice';
import { startSocket, stopSocket } from './socket/socketEvents';
import { AppShell, OfflineBanner, ProtectedRoute, PublicOnlyRoute, Spinner } from './components/common/Common';
import Splash from './pages/Splash';
import Onboarding from './pages/Onboarding';
import { Login, Register, MobileLogin, ForgotPassword } from './pages/Auth';
import Home from './pages/Home';
import Rooms from './pages/Rooms';
import RoomLobby from './pages/RoomLobby';
import Game from './pages/Game';
import PreviewTable from './pages/PreviewTable';
import PreviewResult from './pages/PreviewResult';
import Result from './pages/Result';
import { History, Leaderboard, Friends, Notifications } from './pages/Lists';
import Profile, { ProfileSetup } from './pages/Profile';
import Achievements from './pages/Achievements';
import Wallet from './pages/Wallet';
import Themes from './pages/Themes';
import Store from './pages/Store';
import { Rules, Help, Settings } from './pages/Info';
import { AnimationsApplier, RippleHost } from './components/fx/Fx';
import { fetchStore } from './features/store/storeSlice';
import { applyCosmeticVars } from './utils/cosmetics';
import DailyRewardModal from './components/rewards/DailyRewardModal';
import LevelUpModal from './components/rewards/LevelUpModal';
import { fetchWallet } from './features/wallet/walletSlice';
import { fetchLevel } from './features/level/levelSlice';
import { fetchThemes, selectActiveTheme } from './features/themes/themesSlice';
import { applyThemeVars } from './utils/themes';
import MaintenanceGate from './components/common/MaintenanceScreen';
import { maintenanceStarted } from './features/maintenance/maintenanceSlice';

/** Owns the socket lifecycle: connect while a token exists, disconnect on logout. */
export function SocketBridge() {
  const dispatch = useDispatch();
  const store = useStore();
  const { accessToken, user } = useSelector(selectAuth);
  const authed = !!accessToken && !!user;
  useEffect(() => {
    if (!authed) {
      stopSocket(dispatch);
      return undefined;
    }
    startSocket(accessToken, dispatch, store.getState);
    dispatch(fetchNotifications());
    dispatch(fetchWallet());
    dispatch(fetchLevel());
    dispatch(fetchThemes());
    dispatch(fetchStore());
    return () => stopSocket(dispatch);
    // reconnect only when the user identity changes; Socket.IO handles transient drops
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed, user?.id]);
  return null;
}

/** Applies the selected table theme to the document as CSS variables (felt, rim, card backs, accent). */
export function ThemeApplier() {
  const theme = useSelector(selectActiveTheme);
  useEffect(() => { applyThemeVars(theme); }, [theme]);
  return null;
}

/** Applies the equipped card back / face / suit colours to the document as CSS variables. */
export function CosmeticApplier() {
  const selected = useSelector((s) => s.store.selected);
  useEffect(() => { applyCosmeticVars(selected); }, [selected]);
  return null;
}

export default function App() {
  const dispatch = useDispatch();
  const { bootstrapped, accessToken } = useSelector(selectAuth);
  useEffect(() => {
    configureApi({
      onError: (e) => {
        if (e.status !== 401) toast.error(e.message, { toastId: `${e.code}-${e.message}` });
      },
      onLogout: () => {
        dispatch(forceLogout());
        toast.info(SESSION_EXPIRED_MESSAGE, { toastId: 'session-expired' });
      },
      onTokens: (t) => dispatch(tokensRefreshed(t)),
      onMaintenance: (m) => dispatch(maintenanceStarted(m)),
    });
    if (accessToken) dispatch(bootstrapAuth());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!bootstrapped) return <Spinner />;
  return (
    <>
      <OfflineBanner />
      <MaintenanceGate />
      <SocketBridge />
      <ThemeApplier />
      <CosmeticApplier />
      <AnimationsApplier />
      <RippleHost />
      <Routes>
        {import.meta.env.DEV && <Route path="/preview/table" element={<PreviewTable />} />}
        {import.meta.env.DEV && (<Route element={<AppShell />}><Route path="/preview/result" element={<PreviewResult />} /><Route path="/preview/result/:variant" element={<PreviewResult />} /></Route>)}
      <Route path="/splash" element={<Splash />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/otp" element={<MobileLogin />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/profile-setup" element={<ProfileSetup />} />
          <Route path="/game/:gameId" element={<Game />} />
          <Route element={<AppShell />}>
            <Route path="/" element={<Home />} />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/room/:id" element={<RoomLobby />} />
            <Route path="/result/:gameId" element={<Result />} />
            <Route path="/history" element={<History />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/friends" element={<Friends />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/themes" element={<Themes />} />
            <Route path="/store" element={<Store />} />
            <Route path="/rules" element={<Rules />} />
            <Route path="/help" element={<Help />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}


