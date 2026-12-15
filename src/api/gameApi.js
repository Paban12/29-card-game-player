import api, { unwrap, unwrapFull } from './axiosInstance';

export const gameApi = {
  list: (params) => api.get('/games', { params }).then(unwrapFull),
  get: (id) => api.get(`/games/${id}`).then(unwrap),
  state: (id) => api.get(`/games/${id}/state`).then(unwrap),
  bid: (id, amount, actionId) => api.post(`/games/${id}/bid`, { amount, actionId }).then(unwrap),
  pass: (id, actionId) => api.post(`/games/${id}/pass`, { actionId }).then(unwrap),
  trump: (id, suit, actionId) => api.post(`/games/${id}/trump`, { suit, actionId }).then(unwrap),
  seventhCard: (id, actionId, slot) => api.post(`/games/${id}/seventh-card`, slot === undefined ? { actionId } : { slot, actionId }).then(unwrap),
  jokerPick: (id, slot, actionId) => api.post(`/games/${id}/joker-pick`, { slot, actionId }).then(unwrap),
  rules: (id) => api.get(`/games/${id}/rules`).then(unwrap),
  playCard: (id, card, actionId) => api.post(`/games/${id}/play-card`, { card, actionId }).then(unwrap),
  double: (id, actionId) => api.post(`/games/${id}/double`, { actionId }).then(unwrap),
  redouble: (id, actionId) => api.post(`/games/${id}/redouble`, { actionId }).then(unwrap),
  declineDouble: (id, actionId) => api.post(`/games/${id}/decline-double`, { actionId }).then(unwrap),
  declarePair: (id, actionId) => api.post(`/games/${id}/declare-pair`, { actionId }).then(unwrap),
  leave: (id) => api.post(`/games/${id}/leave`).then(unwrap),
  history: (id) => api.get(`/games/${id}/history`).then(unwrap),
  result: (id) => api.get(`/games/${id}/result`).then(unwrap),
};
export default gameApi;
