// API configuration for PetTrack Web App
import axios from 'axios';

// Backend URL configuration
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

// Create axios instance with default config
export const api = axios.create({
  baseURL: BACKEND_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add any auth tokens or additional headers here
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// API endpoints
export const endpoints = {
  // User endpoints
  users: {
    googleAuth: '/api/users/google-auth',
    login: '/api/users/login',
    loginPhone: '/api/users/login-phone',
    register: '/api/users/register',
    profile: (id) => `/api/users/${id}`,
    update: (id) => `/api/users/${id}`,
    verify: (id) => `/api/users/${id}/verify`,
    updateNotifications: (id) => `/api/users/${id}/update-notifications`,
  },
  
  // Pet endpoints
  pets: {
    list: '/api/pets',
    create: '/api/pets',
    details: (id) => `/api/pets/${id}`,
    update: (id) => `/api/pets/${id}`,
    delete: (id) => `/api/pets/${id}`,
    uploadPhotos: (id) => `/api/pets/${id}/upload-photos`,
    markLost: (id) => `/api/pets/${id}/mark-lost`,
    markFound: (id) => `/api/pets/${id}/mark-found`,
    byOwner: (ownerId) => `/api/pets/owner/${ownerId}`,
  },
  
  // Utility endpoints
  health: '/health',
};

export default api;
