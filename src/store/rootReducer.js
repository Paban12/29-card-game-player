import { combineReducers } from '@reduxjs/toolkit';
import auth from '../features/auth/authSlice';
import profile from '../features/profile/profileSlice';
import room from '../features/room/roomSlice';
import game from '../features/game/gameSlice';
import cards from '../features/cards/cardSlice';
import bidding from '../features/bidding/biddingSlice';
import trump from '../features/trump/trumpSlice';
import doubling from '../features/doubling/doublingSlice';
import score from '../features/score/scoreSlice';
import socket from '../features/socket/socketSlice';
import chat from '../features/chat/chatSlice';
import notification from '../features/notification/notificationSlice';
import settings from '../features/settings/settingsSlice';
import wallet from '../features/wallet/walletSlice';
import rewards from '../features/rewards/rewardsSlice';
import achievements from '../features/achievements/achievementsSlice';
import themes from '../features/themes/themesSlice';
import level from '../features/level/levelSlice';
import rules from '../features/rules/rulesSlice';
import store from '../features/store/storeSlice';
import missions from '../features/missions/missionsSlice';
import maintenance from '../features/maintenance/maintenanceSlice';

const combined = combineReducers({ auth, profile, room, game, cards, bidding, trump, doubling, score, socket, chat, notification, settings, wallet, rewards, achievements, themes, level, rules, store, missions, maintenance });

/** Actions after which the player has no active room/game: all table state is reset to its initial value. */
export const TABLE_CLEARED_ACTIONS = ['game/leave/fulfilled', 'game/tableLeft'];
export const TABLE_SLICES = ['room', 'cards', 'bidding', 'trump', 'doubling', 'score', 'chat', 'rules'];

const rootReducer = (state, action) => {
  if (state && TABLE_CLEARED_ACTIONS.includes(action.type)) {
    const next = { ...state };
    TABLE_SLICES.forEach((k) => delete next[k]);
    return combined(next, action);
  }
  return combined(state, action);
};
export default rootReducer;
