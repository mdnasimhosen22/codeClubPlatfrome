import api from './client.js';

export const resourcesApi = {
  list: (params = {}) => api.get('/resources', { params }).then((r) => r.data),
  roadmaps: (params = {}) => api.get('/resources/roadmaps', { params }).then((r) => r.data.data),
  create: (body) => api.post('/resources', body).then((r) => r.data.data),
  update: (id, body) => api.patch(`/resources/${id}`, body).then((r) => r.data.data),
  remove: (id) => api.delete(`/resources/${id}`).then((r) => r.data.data),
};

export const blogsApi = {
  list: (params = {}) => api.get('/blogs', { params }).then((r) => r.data),
  get: (slug) => api.get(`/blogs/${slug}`).then((r) => r.data.data),
  submit: (body) => api.post('/blogs', body).then((r) => r.data.data),
  like: (slug) => api.post(`/blogs/${slug}/like`).then((r) => r.data.data),
};

export const projectsApi = {
  list: (params = {}) => api.get('/projects', { params }).then((r) => r.data),
  submit: (body) => api.post('/projects', body).then((r) => r.data.data),
  setStatus: (slug, body) => api.patch(`/projects/${slug}/status`, body).then((r) => r.data.data),
  update: (slug, body) => api.patch(`/projects/${slug}`, body).then((r) => r.data.data),
  remove: (slug) => api.delete(`/projects/${slug}`).then((r) => r.data.data),
  submissions: (taskId) => api.get(`/projects/${taskId}/submissions`).then((r) => r.data.data),
};

export const alumniApi = {
  list: (params = {}) => api.get('/alumni', { params }).then((r) => r.data.data),
};

export const certificatesApi = {
  verify: (certId) => api.get(`/certificates/verify/${certId}`).then((r) => r.data.data),
  my: () => api.get('/certificates/my').then((r) => r.data.data),
  downloadUrl: (certId) => `/api/v1/certificates/${certId}/pdf`,
};

export const notificationsApi = {
  list: (params = {}) => api.get('/notifications', { params }).then((r) => r.data),
  unread: () => api.get('/notifications/unread-count').then((r) => r.data.data),
  markRead: () => api.patch('/notifications/read-all').then((r) => r.data.data),
};

export const searchApi = {
  search: (q) => api.get('/search', { params: { q } }).then((r) => r.data.data),
};

export default { resourcesApi, blogsApi, projectsApi, alumniApi, certificatesApi, notificationsApi, searchApi };
