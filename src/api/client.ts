import axios from 'axios';
import { getAuthToken } from '@/lib/auth';
import { API_BASE_URL } from '@/api/config';

// 1. Define the base configuration once
export const zugetApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Accept': 'application/json',
    'Accept-Language': 'en-US,en;q=0.9',
  },
});

// 2. Interceptor automatically injects the token into EVERY request
zugetApi.interceptors.request.use(
  (config) => {
    // Dynamically fetch your token from centralized auth utility
    const token = getAuthToken();
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);