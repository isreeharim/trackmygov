import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'https://trackmygovserver.vercel.app/api';

const api = axios.create({ baseURL });

// Attach the JWT (if present) to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tmg_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalise error messages and auto-logout on auth failure.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';

    if (status === 401 && localStorage.getItem('tmg_token')) {
      // Token invalid/expired — clear it so the UI can react.
      localStorage.removeItem('tmg_token');
      // Avoid redirect loop if already on an auth page.
      if (!['/login', '/register'].includes(window.location.pathname)) {
        window.location.href = '/login';
      }
    }

    return Promise.reject(new Error(message));
  }
);

export default api;
