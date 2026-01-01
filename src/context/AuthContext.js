import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';
import { authEvents } from '../utils/authEvents';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();

    // Listen for forced logout events (e.g., from API interceptor)
    const handleForceLogout = async () => {
      // Clear AsyncStorage to ensure clean state
      try {
        await AsyncStorage.multiRemove(['token', 'accessToken', 'refreshToken', 'user']);
      } catch (error) {
        console.error('Error clearing storage on force logout:', error);
      }
      // Clear state
      setUser(null);
      setToken(null);
      delete api.defaults.headers.common['Authorization'];
    };

    authEvents.on('forceLogout', handleForceLogout);

    return () => {
      authEvents.off('forceLogout', handleForceLogout);
    };
  }, []);

  const loadStoredAuth = async () => {
    try {
      // Try accessToken first, fallback to token
      const storedToken = await AsyncStorage.getItem('accessToken') || await AsyncStorage.getItem('token');
      const storedUser = await AsyncStorage.getItem('user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      }
    } catch (error) {
      console.error('Error loading stored auth:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      // Use simplified auth endpoint
      const response = await api.post('/auth/simplified/login', { email, password });
      const { user: userData, accessToken, refreshToken } = response.data.data || {};

      if (accessToken) {
        setToken(accessToken);
        await AsyncStorage.setItem('token', accessToken);
        await AsyncStorage.setItem('accessToken', accessToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      }
      if (refreshToken) {
        await AsyncStorage.setItem('refreshToken', refreshToken);
      }
      if (userData) {
        // Ensure user object has both _id and id for compatibility
        const normalizedUser = {
          ...userData,
          id: userData.id || userData._id,
          _id: userData._id || userData.id,
        };
        setUser(normalizedUser);
        await AsyncStorage.setItem('user', JSON.stringify(normalizedUser));
      }

      // Return success with isVerified status for navigation handling
      return { 
        success: true,
        isVerified: userData?.isVerified ?? false,
        user: userData,
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    }
  };

  const register = async userData => {
    try {
      const response = await api.post('/auth/register', userData);
      const { user: newUser, token: authToken, accessToken, refreshToken } = response.data.data;
      const token = authToken || accessToken;

      setUser(newUser);
      setToken(token);
      if (token) {
        await AsyncStorage.setItem('token', token);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }
      if (accessToken) {
        await AsyncStorage.setItem('accessToken', accessToken);
      }
      if (refreshToken) {
        await AsyncStorage.setItem('refreshToken', refreshToken);
      }
      if (newUser) {
        await AsyncStorage.setItem('user', JSON.stringify(newUser));
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    }
  };

  const logout = async () => {
    try {
      // Call logout API if refresh token exists
      const refreshToken = await AsyncStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          await api.post('/auth/simplified/logout', { refreshToken });
        } catch (error) {
          // Continue with logout even if API call fails
          console.log('Logout API call failed:', error);
        }
      }

      // Clear all stored auth data
      try {
        await AsyncStorage.multiRemove(['token', 'accessToken', 'refreshToken', 'user']);
      } catch (storageError) {
        console.error('Error clearing AsyncStorage:', storageError);
        // Try clearing individually as fallback
        try {
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('accessToken');
          await AsyncStorage.removeItem('refreshToken');
          await AsyncStorage.removeItem('user');
        } catch (fallbackError) {
          console.error('Error in fallback storage clear:', fallbackError);
        }
      }
      
      // Clear state - this will trigger RootNavigator to switch to AuthStack
      setUser(null);
      setToken(null);
      
      // Remove authorization header
      if (api.defaults.headers.common['Authorization']) {
        delete api.defaults.headers.common['Authorization'];
      }
      
      console.log('Logout completed successfully');
    } catch (error) {
      console.error('Error logging out:', error);
      // Even if there's an error, clear state to ensure logout happens
      setUser(null);
      setToken(null);
      if (api.defaults.headers.common['Authorization']) {
        delete api.defaults.headers.common['Authorization'];
      }
    }
  };

  // Refresh user data from AsyncStorage (useful after profile updates)
  const refreshUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      const storedToken = await AsyncStorage.getItem('accessToken') || await AsyncStorage.getItem('token');
      
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      }
      
      if (storedToken) {
        setToken(storedToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
    }
  };

  // Update user verification status (called after OTP verification)
  const updateUserVerification = async (isVerified) => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        parsedUser.isVerified = isVerified;
        parsedUser.verifiedAt = isVerified ? new Date().toISOString() : undefined;
        await AsyncStorage.setItem('user', JSON.stringify(parsedUser));
        setUser(parsedUser);
      }
    } catch (error) {
      console.error('Error updating user verification:', error);
    }
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    loadStoredAuth,
    refreshUser,
    updateUserVerification,
    isAuthenticated: !!user && !!token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
