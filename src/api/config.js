import axios from 'axios';
import { toast } from 'react-hot-toast';

// Create axios instance with base configuration
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token to requests
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request in development
    if (import.meta.env.DEV) {
      console.log('🚀 API Request:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        data: config.data,
        headers: config.headers,
      });
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log('✅ API Response:', {
        status: response.status,
        url: response.config.url,
        data: response.data,
      });
    }
    
    return response;
  },
  (error) => {
    // Handle different error types
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          // But don't redirect if we're already on the login page (to allow login errors to show)
          if (window.location.pathname !== '/login') {
            localStorage.removeItem('token');
            toast.error('Session expired. Please login again.');
            window.location.href = '/login';
          }
          break;
          
        case 403:
          toast.error('Access denied. You don\'t have permission.');
          break;
          
        case 404:
          toast.error('Resource not found.');
          break;
          
        case 422:
          // Validation errors
          if (data.errors) {
            Object.values(data.errors).forEach(errorMsg => {
              toast.error(errorMsg);
            });
          } else {
            toast.error(data.message || 'Validation failed.');
          }
          break;
          
        case 500:
          toast.error('Server error. Please try again later.');
          break;
          
        default:
          // Don't show toast for 400 errors - let the form handle them
          if (status !== 400) {
            toast.error(data.message || 'An error occurred.');
          }
      }
      
      console.error('❌ API Error:', {
        status,
        url: error.config?.url,
        data,
      });
      
    } else if (error.request) {
      // Network error
      toast.error('Network error. Please check your connection.');
      console.error('❌ Network Error:', error.request);
      
    } else {
      // Other error
      toast.error('An unexpected error occurred.');
      console.error('❌ Unexpected Error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
    