import axios from 'axios';
import { IResponseEntity } from '../types/api';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('facilink_access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('facilink_access_token');
      localStorage.removeItem('facilink_user_profile');
      window.location.hash = '#/login';
    }
    const errorData: IResponseEntity = error.response?.data || {
      code: error.response?.status || 500,
      status: 'error',
      message: error.message || 'Terjadi kesalahan jaringan atau server',
    };
    return Promise.reject(errorData);
  },
);

