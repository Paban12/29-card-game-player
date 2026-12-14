import api, { unwrap } from './axiosInstance';

const quiet = { silent: true };

export const missionsApi = {
  daily: () => api.get('/missions/daily', quiet).then(unwrap),
  claim: (id) => api.post(`/missions/${encodeURIComponent(id)}/claim`).then(unwrap),
  spinStatus: () => api.get('/rewards/spin', quiet).then(unwrap),
  spin: () => api.post('/rewards/spin').then(unwrap),
};
export default missionsApi;
