import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, Alert } from 'react-native';
import { authEvents } from '../utils/authEvents';
import Toast from 'react-native-toast-message';

/* -----------------------------------------------------
   BASE URL 
----------------------------------------------------- */
const getBaseURL = () => {
  // return 'https://api.playlio.co/api';
  return "https://9d62e785cd1e.ngrok-free.app/api"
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
   RATE LIMIT ALERT TRACKING
----------------------------------------------------- */
let isRateLimitAlertShowing = false;
const RATE_LIMIT_ALERT_COOLDOWN = 10000; // 10 seconds cooldown between alerts
let lastRateLimitAlertTime = 0;

/* -----------------------------------------------------
   RESPONSE INTERCEPTOR
----------------------------------------------------- */
api.interceptors.response.use(
  response => {
    // Check for rate limit errors in successful responses (429 is treated as success due to validateStatus)
    // Check both response.status and response.data for rate limit indicators
    const isRateLimit = response.status === 429 || 
                       response.data?.code === "RATE_LIMIT_EXCEEDED" ||
                       response.data?.message?.toLowerCase().includes("too many requests");
    
    if (isRateLimit) {
      const rateLimitMessage = response.data?.message || "Too many requests from this IP, please try again later.";
      const retryAfter = response.data?.retryAfter;
      const displayMessage = retryAfter 
        ? `${rateLimitMessage} Please try again in ${Math.ceil(retryAfter / 60)} minute(s).`
        : rateLimitMessage;
      
      // Only show alert if one isn't already showing and cooldown has passed
      const now = Date.now();
      if (!isRateLimitAlertShowing && (now - lastRateLimitAlertTime > RATE_LIMIT_ALERT_COOLDOWN)) {
        isRateLimitAlertShowing = true;
        lastRateLimitAlertTime = now;
        
        // Use setTimeout to ensure alert is shown in next event loop
        // This prevents any blocking issues
        setTimeout(() => {
          Alert.alert(
            'Too Many Requests',
            displayMessage,
            [
              {
                text: 'OK',
                onPress: () => {
                  // Reset flag immediately when OK is pressed
                  isRateLimitAlertShowing = false;
                }
              }
            ]
          );
        }, 0);
      }
      
      // Also show toast as backup
      Toast.show({
        type: 'error',
        text1: 'Too Many Requests',
        text2: displayMessage,
        position: 'top',
        visibilityTime: 5000,
      });
      
      // Convert to error so it's handled properly
      const rateLimitError = new Error(displayMessage);
      rateLimitError.response = response;
      rateLimitError.userMessage = displayMessage;
      rateLimitError.isRateLimitHandled = true; // Flag to prevent duplicate alerts
      return Promise.reject(rateLimitError);
    }
    return response;
  },

  async error => {
    let message = "An unexpected error occurred";
    const cfg = error.config || {};
    const url = cfg.url || "unknown";

    const enhancedError = { ...error };
    // Preserve the isRateLimitHandled flag if it exists
    if (error.isRateLimitHandled) {
      enhancedError.isRateLimitHandled = true;
    }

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

      // Handle 429 - Rate Limit Exceeded (only if not already handled in success handler)
      if ((status === 429 || errorCode === "RATE_LIMIT_EXCEEDED") && !enhancedError.isRateLimitHandled) {
        const rateLimitMessage = errorMessage || "Too many requests from this IP, please try again later.";
        const retryAfter = error.response.data?.retryAfter;
        const displayMessage = retryAfter 
          ? `${rateLimitMessage} Please try again in ${Math.ceil(retryAfter / 60)} minute(s).`
          : rateLimitMessage;
        
        // Only show alert if one isn't already showing and cooldown has passed
        const now = Date.now();
        if (!isRateLimitAlertShowing && (now - lastRateLimitAlertTime > RATE_LIMIT_ALERT_COOLDOWN)) {
          isRateLimitAlertShowing = true;
          lastRateLimitAlertTime = now;
          
          // Show alert dialog for rate limit errors
          // Use setTimeout to ensure alert is shown in next event loop
          setTimeout(() => {
            Alert.alert(
              'Too Many Requests',
              displayMessage,
              [
                {
                  text: 'OK',
                  onPress: () => {
                    // Reset flag immediately when OK is pressed
                    isRateLimitAlertShowing = false;
                  }
                }
              ]
            );
          }, 0);
        }
        
        // Also show toast as backup
        Toast.show({
          type: 'error',
          text1: 'Too Many Requests',
          text2: displayMessage,
          position: 'top',
          visibilityTime: 5000,
        });
        
        enhancedError.userMessage = displayMessage;
        enhancedError.isRateLimitHandled = true;
        return Promise.reject(enhancedError);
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
