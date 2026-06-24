import axios from 'axios';

const normalizeBaseURL = (url) => url.replace(/\/$/, '');

const baseURL = import.meta.env.VITE_API_URL
  ? normalizeBaseURL(import.meta.env.VITE_API_URL)
  : '/api';

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

export const getApiErrorMessage = (error, fallback = 'Request failed') => {
  if (!error.response) {
    if (error.code === 'ERR_NETWORK') {
      return 'Cannot reach the API server. Check VITE_API_URL on Vercel or vercel.json backend URL.';
    }
    return error.message || fallback;
  }

  const data = error.response.data;
  if (data?.errors?.length) {
    return data.errors.map((entry) => entry.message).join(', ');
  }

  return data?.message || fallback;
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const shipmentAPI = {
  getAll: (params) => api.get('/shipments', { params }),
  getById: (id) => api.get(`/shipments/${id}`),
  create: (data) => api.post('/shipments', data),
  update: (id, data) => api.put(`/shipments/${id}`, data),
  delete: (id) => api.delete(`/shipments/${id}`),
};

export const trackingAPI = {
  track: (trackingNumber) => api.get(`/tracking/${trackingNumber}`),
};

export const driverAPI = {
  getAll: () => api.get('/drivers'),
  create: (data) => api.post('/drivers', data),
  update: (id, data) => api.put(`/drivers/${id}`, data),
  delete: (id) => api.delete(`/drivers/${id}`),
};

export const vehicleAPI = {
  getAll: () => api.get('/vehicles'),
  create: (data) => api.post('/vehicles', data),
  update: (id, data) => api.put(`/vehicles/${id}`, data),
  delete: (id) => api.delete(`/vehicles/${id}`),
};

export const reportAPI = {
  getDashboard: () => api.get('/reports/dashboard'),
};

export const chatAPI = {
  send: (message, history) => api.post('/chat', { message, history }),
  getSuggestions: () => api.get('/chat/suggestions'),
};

export default api;
