import api, { unwrap } from './axiosInstance';

const quiet = { silent: true };

export const storeApi = {
  list: () => api.get('/store', quiet).then(unwrap),
  buy: (key) => api.post(`/store/${encodeURIComponent(key)}/buy`, {}, quiet).then(unwrap),
  equip: (key) => api.post(`/store/${encodeURIComponent(key)}/equip`, {}, quiet).then(unwrap),
};
export default storeApi;
