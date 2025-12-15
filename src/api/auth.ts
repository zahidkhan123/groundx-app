import { api } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Auth API functions for simplified authentication flow
 */

export interface RegisterData {
  email: string;
  password: string;
  confirmPassword: string;
  role: 'player' | 'ground_owner';
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      _id: string;
      email: string;
      role: string; // Single role, not array
      isProfileCompleted: boolean;
    };
    accessToken: string;
    refreshToken: string;
  };
}

/**
 * Register new user - groundlyx
 * Signup: email, password, confirmPassword, role
 */
export const register = async (data: RegisterData): Promise<AuthResponse> => {
  const response = await api.post('/auth/simplified/register', data);
  
  if (response.data.success) {
    // Store tokens
    await AsyncStorage.setItem('accessToken', response.data.data.accessToken);
    await AsyncStorage.setItem('refreshToken', response.data.data.refreshToken);
    // Store user data
    if (response.data.data.user) {
      await AsyncStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
  }
  
  return response.data;
};

/**
 * Login user - groundlyx
 */
export const login = async (data: LoginData): Promise<AuthResponse> => {
  const response = await api.post('/auth/simplified/login', data);
  
  if (response.data.success) {
    // Store tokens
    await AsyncStorage.setItem('accessToken', response.data.data.accessToken);
    await AsyncStorage.setItem('refreshToken', response.data.data.refreshToken);
    // Store user data
    if (response.data.data.user) {
      await AsyncStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
  }
  
  return response.data;
};

/**
 * Refresh access token
 */
export const refreshToken = async (): Promise<{ accessToken: string; refreshToken: string }> => {
  const refreshTokenValue = await AsyncStorage.getItem('refreshToken');
  
  if (!refreshTokenValue) {
    throw new Error('No refresh token available');
  }
  
  const response = await api.post('/auth/simplified/refresh', {
    refreshToken: refreshTokenValue,
  });
  
  if (response.data.success && response.data.data) {
    // Update tokens only if they exist
    if (response.data.data.accessToken) {
      await AsyncStorage.setItem('accessToken', response.data.data.accessToken);
      // Also store as 'token' for backward compatibility
      await AsyncStorage.setItem('token', response.data.data.accessToken);
    }
    if (response.data.data.refreshToken) {
      await AsyncStorage.setItem('refreshToken', response.data.data.refreshToken);
    }
    
    return {
      accessToken: response.data.data.accessToken || '',
      refreshToken: response.data.data.refreshToken || '',
    };
  }
  
  throw new Error('Failed to refresh token');
};

/**
 * Logout user
 */
export const logout = async (): Promise<void> => {
  const refreshTokenValue = await AsyncStorage.getItem('refreshToken');
  
  if (refreshTokenValue) {
    try {
      await api.post('/auth/simplified/logout', {
        refreshToken: refreshTokenValue,
      });
    } catch (error) {
      // Continue with logout even if API call fails
      console.log('Logout API call failed:', error);
    }
  }
  
  // Clear tokens
  await AsyncStorage.removeItem('accessToken');
  await AsyncStorage.removeItem('refreshToken');
  await AsyncStorage.removeItem('token'); // Legacy token
};

/**
 * Get current user
 */
export const getMe = async () => {
  const response = await api.get('/auth/simplified/me');
  return response.data;
};

/**
 * Forgot password - Send OTP
 */
export const forgotPassword = async (email: string) => {
  const response = await api.post('/auth/simplified/forgot-password', { email });
  return response.data;
};

/**
 * Reset password - Using OTP
 */
export const resetPassword = async (email: string, otp: string, newPassword: string) => {
  const response = await api.post('/auth/simplified/reset-password', {
    email,
    otp,
    newPassword,
  });
  return response.data;
};

