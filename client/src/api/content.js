import api from './client.js';

export const noticesApi = {
  list: (params = {}) => api.get('/notices', { params }).then((r) => r.data.data),
};

export const galleryApi = {
  list: (params = {}) => api.get('/gallery', { params }).then((r) => r.data.data),
  get: (id) => api.get(`/gallery/${id}`).then((r) => r.data.data),
  createAlbum: (body) => api.post('/gallery', body).then((r) => r.data.data),
  addPhotos: (id, photos) => api.post(`/gallery/${id}/photos`, { photos }).then((r) => r.data.data),
  removePhoto: (photoId) => api.delete(`/gallery/photos/${photoId}`).then((r) => r.data.data),
};

export const committeeApi = {
  list: (params = {}) => api.get('/committee', { params }).then((r) => r.data.data),
  years: () => api.get('/committee/years').then((r) => r.data.data),
};

export default { noticesApi, galleryApi, committeeApi };
