import axios from 'axios';

/**
 * Axios instance with baseURL /api/v1 (proxied to the server in dev).
 * Attaches the access token and transparently refreshes on 401.
 */
export const api = axios.create({
  baseURL: '/api/v1',
  withCredentials: true,
});

let refreshPromise = null;

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cc_access');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    // Do not attempt refresh on auth endpoints themselves.
    const isAuthRoute = original.url?.includes('/auth/login') || original.url?.includes('/auth/refresh');

    if (status === 401 && !original._retry && !isAuthRoute) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post('/api/v1/auth/refresh', {}, { withCredentials: true })
            .then((res) => res.data.data);
        }
        const data = await refreshPromise;
        refreshPromise = null;
        localStorage.setItem('cc_access', data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch (refreshError) {
        refreshPromise = null;
        // Only redirect if the user *was* logged in (had a token). A guest
        // hitting /auth/me on first load must not be bounced to /login.
        const hadToken = !!localStorage.getItem('cc_access');
        localStorage.removeItem('cc_access');
        if (hadToken && window.location.pathname !== '/login') {
          window.location.assign('/login');
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

/** Normalise an axios error into a friendly message. */
export function errorMessage(err) {
  return err?.response?.data?.error?.message || err?.message || 'Something went wrong';
}

/** Normalise field-level validation errors. */
export function errorFields(err) {
  return err?.response?.data?.error?.fields || {};
}

export default api;
