import axios from 'axios';
import { isTokenExpired, TOKEN_KEY, USER_KEY } from '../utils/token';

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api').replace(/\/+$/, '');
const baseURL = rawBaseUrl.endsWith('/api') ? rawBaseUrl : `${rawBaseUrl}/api`;

const axiosClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

function clearSessionAndRedirect() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  if (!window.location.pathname.startsWith('/login')) {
    window.location.replace('/login?expired=1');
  }
}

axiosClient.interceptors.request.use(
  (config) => {
    const isAuthEndpoint = config.url?.startsWith('/auth/');
    if (isAuthEndpoint) {
      return config;
    }

    const token = localStorage.getItem(TOKEN_KEY);
    if (!token || isTokenExpired(token)) {
      clearSessionAndRedirect();
      return Promise.reject(new axios.Cancel('Session expired'));
    }

    config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthEndpoint = error.config?.url?.startsWith('/auth/');

    if (status === 401 && !isAuthEndpoint) {
      clearSessionAndRedirect();
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
