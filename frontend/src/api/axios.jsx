// api/axios.jsx - FIXED VERSION (No process.env)
import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  // Use localhost:5000 as default, but you can change this
  baseURL: 'http://localhost:5000/api', // Hardcode the base URL
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  timeout: 30000, // 30 seconds timeout
});

// Request interceptor - add auth token to requests
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const token = localStorage.getItem('token');
    
    // If token exists, add to Authorization header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request in development mode (optional)
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    
    return config;
  },
  (error) => {
    // Handle request error
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor - handle responses and errors
api.interceptors.response.use(
  (response) => {
    // Log successful response
    console.log(`API Response: ${response.status} ${response.config.url}`);
    
    return response;
  },
  (error) => {
    // Handle response errors
    
    // Log error
    console.error('API Error:', {
      status: error.response?.status,
      url: error.config?.url,
      message: error.response?.data?.message || error.message
    });
    
    // Handle 401 Unauthorized (token expired/invalid)
    if (error.response?.status === 401) {
      console.log('Authentication failed, redirecting to login...');
      
      // Clear local storage
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      localStorage.removeItem('role');
      localStorage.removeItem('mfaUserId');
      
      // Redirect to login page
      setTimeout(() => {
        window.location.href = '/login';
      }, 100);
    }
    
    // Handle 403 Forbidden (insufficient permissions)
    if (error.response?.status === 403) {
      console.log('Access forbidden - insufficient permissions');
      // You could show a notification or redirect to unauthorized page
    }
    
    // Handle 404 Not Found
    if (error.response?.status === 404) {
      console.log('Resource not found');
    }
    
    // Handle 500 Internal Server Error
    if (error.response?.status >= 500) {
      console.error('Server error occurred');
    }
    
    // Handle network errors (no response)
    if (!error.response) {
      console.error('Network error - check your connection or server status');
      // You could show a network error notification
    }
    
    // Return error for component-level handling
    return Promise.reject(error);
  }
);

export default api;