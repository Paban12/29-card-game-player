import api, { unwrap, unwrapFull } from './axiosInstance';

export const roomApi = {
  create: (body) => api.post('/rooms', body).then(unwrap),
  list: (params) => api.get('/rooms', { params }).then(unwrapFull),
  get: (id) => api.get(`/rooms/${id}`).then(unwrap),
  join: (id) => api.post(`/rooms/${id}/join`).then(unwrap),
  leave: (id) => api.post(`/rooms/${id}/leave`).then(unwrap),
  ready: (id, ready) => api.post(`/rooms/${id}/ready`, { ready }).then(unwrap),
  start: (id) => api.post(`/rooms/${id}/start`).then(unwrap),
  joinByCode: (code) => api.post('/rooms/join-by-code', { code }).then(unwrap),
  players: (id) => api.get(`/rooms/${id}/players`).then(unwrap),
};
export default roomApi;
