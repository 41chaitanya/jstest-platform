import axios from 'axios';

// In production (GitHub Pages) VITE_API_URL points to the Render backend.
// In development the Vite proxy handles /api → localhost:8000.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/',
  withCredentials: true,
});

// Attach JWT from localStorage to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On 401, clear token and redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/jstest-platform/login';
    }
    return Promise.reject(err);
  }
);

export default api;
