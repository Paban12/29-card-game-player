import api, { unwrap } from './axiosInstance';

export const notificationApi = {
  list: () => api.get('/notifications').then(unwrap),
  read: (id) => api.post(`/notifications/${id}/read`).then(unwrap),
};
export default notificationApi;
