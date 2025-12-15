import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Use the same base URL as the main API
const getBaseURL = () => {
  return 'https://groundx-backend-production.up.railway.app/api';
};

const API_BASE_URL = getBaseURL();


// Separate axios instance for file uploads
const uploadAxios = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // 2 minutes
  maxContentLength: Infinity,
  maxBodyLength: Infinity,
});

// Request interceptor for uploads
uploadAxios.interceptors.request.use(
  async config => {
    const token = await AsyncStorage.getItem('accessToken') || await AsyncStorage.getItem('token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Required for ngrok (if using ngrok)
    config.headers["ngrok-skip-browser-warning"] = "true";

    // DO NOT SET CONTENT-TYPE - Let React Native set it automatically with boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
      // Log for debugging
      if (__DEV__) {
        console.log('[uploadAxios] FormData upload:', {
          url: config.url,
          fullUrl: `${config.baseURL}${config.url}`,
          hasToken: !!token,
          method: config.method,
        });
      }
    }

    return config;
  },
  error => {
    console.error('[uploadAxios] Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for uploads
uploadAxios.interceptors.response.use(
  response => {
    if (__DEV__) {
      console.log('[uploadAxios] Upload success:', {
        url: response.config.url,
        status: response.status,
      });
    }
    return response;
  },
  error => {
    // Enhanced error logging
    if (__DEV__) {
      console.error('[uploadAxios] Upload error:', {
        message: error?.message,
        code: error?.code,
        url: error?.config?.url,
        fullUrl: error?.config?.baseURL && error?.config?.url 
          ? `${error?.config?.baseURL}${error?.config?.url}` 
          : 'unknown',
        response: error?.response ? {
          status: error.response.status,
          data: error.response.data,
        } : 'No response',
        request: error?.request ? 'Request sent' : 'No request',
      });
    }

    // Error handling
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      error.userMessage = `Network error. Cannot reach ${error?.config?.baseURL || 'server'}. Please check:\n1. Backend server is running\n2. ngrok tunnel is active\n3. Internet connection is stable`;
    } else if (error.code === 'ECONNABORTED') {
      error.userMessage = 'Upload timeout. Please try again.';
    } else if (error.response) {
      error.userMessage = error.response.data?.message || `Upload failed (${error.response.status})`;
    } else {
      error.userMessage = error.message || 'Upload failed';
    }
    return Promise.reject(error);
  }
);

export default uploadAxios;

