import api, { unwrap } from './axiosInstance';

export const authApi = {
  register: (body) => api.post('/auth/register', body).then(unwrap),
  login: (body) => api.post('/auth/login', body).then(unwrap),
  requestOtp: (mobile) => api.post('/auth/otp/request', { mobile }).then(unwrap),
  verifyOtp: (mobile, otp) => api.post('/auth/otp/verify', { mobile, otp }).then(unwrap),
  logout: (refreshToken) => api.post('/auth/logout', { refreshToken }, { silent: true }).then(unwrap),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then(unwrap),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }).then(unwrap),
};
export default authApi;
