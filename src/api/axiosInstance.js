import axios from 'axios';
import { API_BASE_URL } from '@/api/config';

// Create a common instance with your base URL
export const api = axios.create({
  baseURL: `${API_BASE_URL}/admin/`,
});