import api from './client.js';

export const problemsApi = {
  list: (params = {}) => api.get('/problems', { params }).then((r) => r.data),
  get: (id) => api.get(`/problems/${id}`).then((r) => r.data.data),
  solve: (id) => api.post(`/problems/${id}/solve`).then((r) => r.data.data),
  unsolve: (id) => api.delete(`/problems/${id}/solve`).then((r) => r.data.data),
  bookmark: (id) => api.post(`/problems/${id}/bookmark`).then((r) => r.data.data),
  bookmarks: (params = {}) => api.get('/problems/bookmarks', { params }).then((r) => r.data),
  progress: () => api.get('/problems/progress').then((r) => r.data.data),
  daily: () => api.get('/problems/daily').then((r) => r.data.data),
  comments: (id) => api.get(`/problems/${id}/comments`).then((r) => r.data.data),
  addComment: (id, body) => api.post(`/problems/${id}/comments`, body).then((r) => r.data.data),
};

export default problemsApi;
