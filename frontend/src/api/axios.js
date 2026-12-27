import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.DEV ? (import.meta.env.VITE_API_URL || 'http://localhost:5000/api') : '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  // A 401 on a request that carried a token means the session is no longer valid.
  if (error.response?.status === 401 && error.config.headers.Authorization) {
    window.dispatchEvent(new Event('auth:expired'));
  }
  return Promise.reject(error);
});

export const errorMessage = (err) => err.response?.data?.message || 'Network problem. Try again';
export default api;
