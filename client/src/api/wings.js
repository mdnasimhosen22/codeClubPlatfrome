import api from './client.js';

export const wingsApi = {
  list: () => api.get('/wings').then((r) => r.data.data),
  get: (slug) => api.get(`/wings/${slug}`).then((r) => r.data.data),
  overview: (slug) => api.get(`/wings/${slug}/overview`).then((r) => r.data.data),
  members: (slug, params = {}) => api.get(`/wings/${slug}/members`, { params }).then((r) => r.data),
  join: (slug) => api.post(`/wings/${slug}/join`).then((r) => r.data.data),
  myWings: () => api.get('/wings/my').then((r) => r.data.data),
  requests: (slug) => api.get(`/wings/${slug}/requests`).then((r) => r.data.data),
  decideJoin: (slug, userId, decision) =>
    api.patch(`/wings/${slug}/join`, { userId, decision }).then((r) => r.data.data),
};

export default wingsApi;
