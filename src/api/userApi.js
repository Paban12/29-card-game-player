import api, { unwrap, unwrapFull } from './axiosInstance';

export const userApi = {
  me: () => api.get('/users/me').then(unwrap),
  update: (body) => api.patch('/users/me', body).then(unwrap),
  stats: () => api.get('/users/me/stats').then(unwrap),
  history: (params) => api.get('/users/me/history', { params }).then(unwrap),
  leaderboard: (params) => api.get('/leaderboard', { params }).then(unwrap),
  friends: () => api.get('/friends').then(unwrap),
  addFriend: (userId) => api.post(`/friends/${userId}`).then(unwrap),
  onlineCount: () => api.get('/online-count', { silent: true }).then(unwrapFull),
};
export default userApi;
