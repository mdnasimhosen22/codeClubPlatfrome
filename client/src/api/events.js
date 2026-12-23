import api from './client.js';

export const eventsApi = {
  list: (params = {}) => api.get('/events', { params }).then((r) => r.data),
  get: (slug) => api.get(`/events/${slug}`).then((r) => r.data.data),
  register: (slug) => api.post(`/events/${slug}/register`).then((r) => r.data.data),
  cancel: (slug) => api.post(`/events/${slug}/cancel`).then((r) => r.data.data),
};

export default eventsApi;
