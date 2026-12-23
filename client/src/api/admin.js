import api from './client.js';

export const adminApi = {
  stats: () => api.get('/admin/stats').then((r) => r.data.data),
  settings: () => api.get('/admin/settings').then((r) => r.data.data),
  updateSettings: (body) => api.patch('/admin/settings', body).then((r) => r.data.data),
  activityLogs: (params = {}) => api.get('/admin/activity-logs', { params }).then((r) => r.data),
};

export const usersApi = {
  list: (params = {}) => api.get('/users', { params }).then((r) => r.data),
  approve: (id) => api.patch(`/users/${id}/approve`).then((r) => r.data.data),
  reject: (id) => api.patch(`/users/${id}/reject`).then((r) => r.data.data),
  changeRole: (id, role) => api.patch(`/users/${id}/role`, { role }).then((r) => r.data.data),
  update: (id, body) => api.patch(`/users/${id}`, body).then((r) => r.data.data),
  remove: (id) => api.delete(`/users/${id}`).then((r) => r.data.data),
};

export const wingsAdminApi = {
  list: () => api.get('/wings').then((r) => r.data.data),
  create: (body) => api.post('/wings', body).then((r) => r.data.data),
  update: (slug, body) => api.patch(`/wings/${slug}`, body).then((r) => r.data.data),
  remove: (slug) => api.delete(`/wings/${slug}`).then((r) => r.data.data),
};

export const eventsAdminApi = {
  list: () => api.get('/events').then((r) => r.data.data),
  create: (body) => api.post('/events', body).then((r) => r.data.data),
  update: (slug, body) => api.patch(`/events/${slug}`, body).then((r) => r.data.data),
  remove: (slug) => api.delete(`/events/${slug}`).then((r) => r.data.data),
};

export const problemsAdminApi = {
  list: () => api.get('/problems').then((r) => r.data.data),
  create: (body) => api.post('/problems', body).then((r) => r.data.data),
  update: (id, body) => api.patch(`/problems/${id}`, body).then((r) => r.data.data),
  remove: (id) => api.delete(`/problems/${id}`).then((r) => r.data.data),
};

export const noticesAdminApi = {
  create: (body) => api.post('/notices', body).then((r) => r.data.data),
};

export default { adminApi, usersApi, wingsAdminApi, eventsAdminApi, problemsAdminApi, noticesAdminApi };
