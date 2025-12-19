import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { authEvents } from '../utils/authEvents';
import Toast from 'react-native-toast-message';

/* -----------------------------------------------------
   BASE URL 
----------------------------------------------------- */
const getBaseURL = () => {
  // return 'https://groundx-backend-production.up.railway.app/api';
  return "https://8157590b8333.ngrok-free.app/api"
};

const API_BASE_URL = getBaseURL();

/* -----------------------------------------------------
   AXIOS INSTANCE
----------------------------------------------------- */
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    "Content-Type": "application/json",
  },
  timeout: 120000,
  maxContentLength: Infinity,
  maxBodyLength: Infinity,
  validateStatus: status => status >= 200 && status < 500,
});

/* -----------------------------------------------------
   REQUEST INTERCEPTOR
----------------------------------------------------- */
api.interceptors.request.use(
  async config => {
    const accessToken =
      (await AsyncStorage.getItem("accessToken")) ||
      (await AsyncStorage.getItem("token"));

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    // Required for ngrok
    config.headers["ngrok-skip-browser-warning"] = "true";

    // ❗ FORM-DATA FIX → Remove content-type so RN sets it automatically
    if (config.data instanceof FormData) {
      console.log('[api interceptor] FormData upload request:', {
        method: config.method,
        url: config.url,
        baseURL: config.baseURL,
        fullUrl: `${config.baseURL}${config.url}`,
        hasAuth: !!accessToken,
        hasFormData: !!config.data,
      });
      
      // Remove Content-Type - React Native will set it with boundary automatically
      // This is critical for FormData to work in React Native
      delete config.headers["Content-Type"];
      
      // Ensure adapter is set correctly for React Native
      // React Native uses XMLHttpRequest adapter by default
      if (!config.adapter) {
        // Let axios use default adapter (XMLHttpRequest in RN)
        config.adapter = undefined;
      }
    }

    return config;
  },
  error => {
    console.error('[api interceptor] Request error:', error);
    return Promise.reject(error);
  }
);

/* -----------------------------------------------------
   ERROR THROTTLING
----------------------------------------------------- */
const recentErrors = new Map();
const ERROR_THROTTLE_MS = 5000;

const shouldLogError = errorKey => {
  const now = Date.now();
  const last = recentErrors.get(errorKey);
  if (!last || now - last > ERROR_THROTTLE_MS) {
    recentErrors.set(errorKey, now);
    return true;
  }
  return false;
};

/* -----------------------------------------------------
   RESPONSE INTERCEPTOR
----------------------------------------------------- */
api.interceptors.response.use(
  response => response,

  async error => {
    let message = "An unexpected error occurred";
    const cfg = error.config || {};
    const url = cfg.url || "unknown";

    const enhancedError = { ...error };

    /* ------------------------- NETWORK ERROR ------------------------ */
    if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
      message = "Network error. Please check your internet connection.";
      enhancedError.userMessage = message;
      return Promise.reject(enhancedError);
    }

    /* ------------------------- TIMEOUT ERROR ------------------------ */
    if (error.code === "ECONNABORTED") {
      message = "Request timeout. Please try again.";
      enhancedError.userMessage = message;
      return Promise.reject(enhancedError);
    }

    /* ------------------------- SERVER RESPONSE ---------------------- */
    if (error.response) {
      const status = error.response.status;
      const errorCode = error.response.data?.code;
      const errorMessage = error.response.data?.message;

      // Check if token is expired - clear auth and redirect to login
      if (errorCode === "TOKEN_EXPIRED" || errorMessage?.toLowerCase().includes("expired")) {
        // Clear all auth data
        await AsyncStorage.multiRemove(["accessToken", "refreshToken", "token", "user"]);
        // Emit event to notify AuthContext to clear state
        authEvents.emit('forceLogout');
        // Show toast notification
        Toast.show({
          type: 'error',
          text1: 'Session Expired',
          text2: 'Your session has expired. Please login again.',
          position: 'top',
          visibilityTime: 3000,
        });
        enhancedError.userMessage = "Your session has expired. Please login again.";
        return Promise.reject(enhancedError);
      }

      // 401 – Try refresh token (but not if it's already TOKEN_EXPIRED)
      if (status === 401 && errorCode !== "TOKEN_EXPIRED") {
        const originalReq = cfg;

        if (!originalReq._retry) {
          originalReq._retry = true;

          try {
            const refreshToken = await AsyncStorage.getItem("refreshToken");

            if (refreshToken) {
              const res = await axios.post(`${API_BASE_URL}/auth/simplified/refresh`, {
                refreshToken,
              });

              if (res.data?.success && res.data?.data) {
                const { accessToken, refreshToken: newRT } = res.data.data;

                await AsyncStorage.setItem("accessToken", accessToken);
                if (newRT) await AsyncStorage.setItem("refreshToken", newRT);

                originalReq.headers.Authorization = `Bearer ${accessToken}`;
                return api(originalReq);
              }
            }
          } catch (e) {
            // Refresh failed, logout user
            await AsyncStorage.multiRemove(["accessToken", "refreshToken", "token", "user"]);
            // Emit event to notify AuthContext to clear state
            authEvents.emit('forceLogout');
            // Show toast notification
            Toast.show({
              type: 'error',
              text1: 'Session Expired',
              text2: 'Your session has expired. Please login again.',
              position: 'top',
              visibilityTime: 3000,
            });
            enhancedError.userMessage = "Session expired. Please login again.";
            return Promise.reject(enhancedError);
          }
        }
      }

      // If 401 and no refresh token available, logout user
      if (status === 401 && errorCode !== "TOKEN_EXPIRED") {
        const refreshToken = await AsyncStorage.getItem("refreshToken");
        if (!refreshToken) {
          // No refresh token available, logout user
          await AsyncStorage.multiRemove(["accessToken", "refreshToken", "token", "user"]);
          authEvents.emit('forceLogout');
          Toast.show({
            type: 'error',
            text1: 'Session Expired',
            text2: 'Your session has expired. Please login again.',
            position: 'top',
            visibilityTime: 3000,
          });
          enhancedError.userMessage = "Session expired. Please login again.";
          return Promise.reject(enhancedError);
        }
      }

      // Generic API error
      enhancedError.userMessage =
        error.response.data?.message || `Server error (${error.response.status})`;

      return Promise.reject(enhancedError);
    }

    /* ------------------------- UNKNOWN ERROR ------------------------ */
    enhancedError.userMessage = message;
    return Promise.reject(enhancedError);
  }
);

export default api;
