import api from './client.js';

/**
 * Auth API calls. Each returns the unwrapped `data` from the standard response.
 */
export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data.data),
  verifyEmail: (token) => api.post('/auth/verify-email', { token }).then((r) => r.data.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data.data),
  refresh: () => api.post('/auth/refresh').then((r) => r.data.data),
  logout: () => api.post('/auth/logout').then((r) => r.data.data),
  me: () => api.get('/auth/me').then((r) => r.data.data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then((r) => r.data.data),
  resetPassword: (token, password) =>
    api.post('/auth/reset-password', { token, password }).then((r) => r.data.data),
  changePassword: (currentPassword, newPassword) =>
    api.post('/auth/change-password', { currentPassword, newPassword }).then((r) => r.data.data),
};

export default authApi;
