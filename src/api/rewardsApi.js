import api, { unwrap, unwrapFull } from './axiosInstance';

const quiet = { silent: true };

export const rewardsApi = {
  wallet: () => api.get('/wallet', quiet).then(unwrap),
  transactions: (params) => api.get('/wallet/transactions', { params, silent: true }).then(unwrapFull),
  daily: () => api.get('/rewards/daily', quiet).then(unwrap),
  claimDaily: () => api.post('/rewards/daily/claim').then(unwrap),
  level: () => api.get('/level', quiet).then(unwrap),
  achievements: () => api.get('/achievements', quiet).then(unwrap),
  claimAchievement: (key) => api.post(`/achievements/${encodeURIComponent(key)}/claim`).then(unwrap),
  themes: () => api.get('/themes', quiet).then(unwrap),
  buyTheme: (key) => api.post(`/themes/${encodeURIComponent(key)}/buy`).then(unwrap),
  selectTheme: (key) => api.post(`/themes/${encodeURIComponent(key)}/select`).then(unwrap),
};
export default rewardsApi;
