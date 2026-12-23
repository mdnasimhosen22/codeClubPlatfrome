import api from './client.js';

export const contestsApi = {
  list: (params = {}) => api.get('/contests', { params }).then((r) => r.data),
  get: (slug) => api.get(`/contests/${slug}`).then((r) => r.data.data),
  register: (slug) => api.post(`/contests/${slug}/register`).then((r) => r.data.data),
};

export const leaderboardApi = {
  get: (params = {}) => api.get('/leaderboard', { params }).then((r) => r.data.data),
};

export default { contestsApi, leaderboardApi };
