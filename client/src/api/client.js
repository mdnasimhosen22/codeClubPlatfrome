import axios from 'axios';

/**
 * API base URL. In development it's '/api/v1' (proxied to the server by Vite).
 * In production, set VITE_API_URL to the deployed backend, e.g.
 * https://your-api.onrender.com/api/v1
 */
const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

/**
 * Axios instance. Attaches the access token and transparently refreshes on 401.
 */
export const api = axios.create({
  baseURL: API_BASE,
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
            .post(`${API_BASE}/auth/refresh`, {}, { withCredentials: true })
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
