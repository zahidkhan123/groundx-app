import { api } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LoginData {
  email: string;
  password: string;
}

interface SignupData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  phoneNumber?: string;
  country: string;
  state: string;
  city: string;
  role: string | string[];
  gender: string;
  favoriteSports: string[];
}

interface AuthResponse {
  success: boolean;
  message?: string;
  data?: {
    user: any;
    token: string;
  };
  errors?: string[];
}

const authService = {
  /**
   * Login user
   * POST /api/auth/login
   */
  login: async (email: string, password: string): Promise<AuthResponse> => {
    try {
      const response = await api.post<AuthResponse>('/auth/login', {
        email,
        password,
      });

      if (response.data.success && response.data.data) {
        // Save token and user to AsyncStorage
        // Check if token exists (old API) or use accessToken (new API)
        const token = response.data.data.token || response.data.data.accessToken;
        if (token) {
          await AsyncStorage.setItem('token', token);
        }
        if (response.data.data.accessToken) {
          await AsyncStorage.setItem('accessToken', response.data.data.accessToken);
        }
        if (response.data.data.refreshToken) {
          await AsyncStorage.setItem('refreshToken', response.data.data.refreshToken);
        }
        if (response.data.data.user) {
          await AsyncStorage.setItem(
            'user',
            JSON.stringify(response.data.data.user),
          );
        }

        return {
          success: true,
          data: response.data.data,
        };
      }

      return {
        success: false,
        message: response.data.message || 'Login failed. Please try again.',
      };
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.errors?.[0] ||
        'Login failed. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  },

  /**
   * Register new user
   * POST /api/auth/register
   */
  signup: async (userData: any): Promise<AuthResponse> => {
    try {
      console.log('authService.signup called with:', userData);

      // Remove countryCode if it exists (shouldn't be there, but just in case)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { countryCode: _countryCode, ...cleanUserData } = userData;

      // Transform frontend data format to backend format
      // Format phone number: Backend expects /^\+?[0-9]{10,15}$/
      // The phoneNumber comes from RegisterScreen2 as: +{countryCode}{phoneNumber}
      // Example: +1234567890 (where 1 is country code, 234567890 is the number)
      const phoneNumberRaw = cleanUserData.phoneNumber || '';

      // Remove all non-digits to get clean digits, then add + prefix
      const phoneDigits = phoneNumberRaw.replace(/\D/g, '');

      // Format: + followed by 10-15 digits
      const formattedPhoneNumber =
        phoneDigits.length >= 10 && phoneDigits.length <= 15
          ? `+${phoneDigits}`
          : phoneNumberRaw; // Keep original if formatting fails

      const signupPayload: SignupData = {
        fullName: cleanUserData.fullName,
        email: cleanUserData.email,
        password: cleanUserData.password,
        confirmPassword: cleanUserData.confirmPassword,
        phoneNumber: formattedPhoneNumber, // Format: +1234567890 (10-15 digits after +)
        phone:
          phoneDigits.length >= 10 && phoneDigits.length <= 15
            ? phoneDigits
            : phoneNumberRaw.replace(/\D/g, ''), // Just digits for phone field
        country: cleanUserData.country,
        state: cleanUserData.state,
        city: cleanUserData.city,
        // Convert single role to array if needed
        role: Array.isArray(cleanUserData.role)
          ? cleanUserData.role
          : cleanUserData.role
          ? [cleanUserData.role]
          : [],
        gender: cleanUserData.gender,
        favoriteSports: cleanUserData.favoriteSports || [],
      };

      console.log('Sending signup payload to API:', signupPayload);
      console.log('API base URL:', api.defaults.baseURL);

      const response = await api.post<AuthResponse>(
        '/auth/register',
        signupPayload,
      );

      console.log('API response received:', response.data);

      if (response.data.success && response.data.data) {
        // Save token and user to AsyncStorage
        // Check if token exists (old API) or use accessToken (new API)
        const token = response.data.data.token || response.data.data.accessToken;
        if (token) {
          await AsyncStorage.setItem('token', token);
        }
        if (response.data.data.accessToken) {
          await AsyncStorage.setItem('accessToken', response.data.data.accessToken);
        }
        if (response.data.data.refreshToken) {
          await AsyncStorage.setItem('refreshToken', response.data.data.refreshToken);
        }
        if (response.data.data.user) {
          await AsyncStorage.setItem(
            'user',
            JSON.stringify(response.data.data.user),
          );
        }

        return {
          success: true,
          message: response.data.message || 'Registration successful',
          data: response.data.data,
        };
      }

      return {
        success: false,
        message: response.data.message || 'Signup failed. Please try again.',
        errors: response.data.errors,
      };
    } catch (error: any) {
      console.error('Signup API error:', error);
      console.error('Error response:', error?.response?.data);
      console.error('Error status:', error?.response?.status);
      console.error('Error message:', error?.message);

      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.errors?.[0] ||
        error?.message ||
        'Signup failed. Please try again.';

      return {
        success: false,
        message: errorMessage,
        errors: error?.response?.data?.errors,
      };
    }
  },

  /**
   * Forgot password - Request OTP
   * POST /api/auth/forgot-password
   */
  forgotPassword: async (email: string): Promise<AuthResponse> => {
    try {
      const response = await api.post<AuthResponse>('/auth/forgot-password', {
        email,
      });

      return {
        success: response.data.success,
        message:
          response.data.message ||
          'Password reset code sent to your email (check console for OTP)',
      };
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        'Failed to send reset code. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  },

  /**
   * Resend OTP
   * POST /api/auth/resend-otp
   */
  resendOTP: async (email: string): Promise<AuthResponse> => {
    try {
      const response = await api.post<AuthResponse>('/auth/resend-otp', {
        email,
      });

      return {
        success: response.data.success,
        message:
          response.data.message ||
          'OTP has been resent to your email (check console for OTP)',
      };
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        'Failed to resend OTP. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  },

  /**
   * Verify OTP
   * POST /api/auth/verify-otp
   */
  verifyOTP: async (email: string, otp: string): Promise<AuthResponse> => {
    try {
      console.log('📞 [authService] Calling verifyOTP API:', { email, otp });
      console.log('📞 [authService] API base URL:', api.defaults.baseURL);
      console.log('📞 [authService] Full URL will be:', `${api.defaults.baseURL}/auth/verify-otp`);
      
      const response = await api.post<AuthResponse>('/auth/verify-otp', {
        email,
        otp,
      });

      console.log('✅ [authService] Verify OTP response received:', response.data);
      console.log('✅ [authService] Response status:', response.status);

      // Backend returns 200 with success: true for valid OTP
      if (response.data && response.data.success === true) {
        return {
          success: true,
          message: response.data.message || 'OTP verified successfully',
          data: response.data.data,
        };
      }

      // This shouldn't happen (backend returns 400 for invalid OTP)
      // But handle it just in case
      return {
        success: false,
        message:
          response.data?.message ||
          'OTP verification failed. Please try again.',
      };
    } catch (error: any) {
      console.error('Verify OTP error:', error);
      console.error('Error response data:', error?.response?.data);
      console.error('Error status:', error?.response?.status);

      // Backend returns 400 for invalid/expired OTP
      // Extract error message from response
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.errors?.[0] ||
        error?.message ||
        'Invalid OTP. Please try again.';

      console.log('Returning error response:', {
        success: false,
        message: errorMessage,
      });

      return {
        success: false,
        message: errorMessage,
      };
    }
  },

  /**
   * Reset password with OTP
   * POST /api/auth/reset-password
   */
  resetPassword: async (
    email: string,
    otp: string,
    newPassword: string,
  ): Promise<AuthResponse> => {
    try {
      const response = await api.post<AuthResponse>('/auth/reset-password', {
        email,
        otp,
        newPassword,
      });

      return {
        success: response.data.success,
        message: response.data.message || 'Password reset successfully',
      };
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        'Failed to reset password. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  },

  /**
   * Get user profile
   * GET /api/auth/profile
   */
  getProfile: async (): Promise<AuthResponse> => {
    try {
      const response = await api.get<AuthResponse>('/auth/profile');

      if (response.data.success && response.data.data) {
        // Update user in AsyncStorage
        await AsyncStorage.setItem(
          'user',
          JSON.stringify(response.data.data.user),
        );

        return {
          success: true,
          data: response.data.data,
        };
      }

      return {
        success: false,
        message: 'Failed to fetch profile',
      };
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        'Failed to fetch profile. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  },

  /**
   * Logout user
   */
  logout: async (): Promise<void> => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated: async (): Promise<boolean> => {
    const token = await AsyncStorage.getItem('token');
    return !!token;
  },

  /**
   * Get stored token
   */
  getToken: async (): Promise<string | null> => {
    return await AsyncStorage.getItem('token');
  },

  /**
   * Get stored user
   */
  getUser: async (): Promise<any | null> => {
    const userString = await AsyncStorage.getItem('user');
    return userString ? JSON.parse(userString) : null;
  },

  /**
   * Google Login
   * POST /api/auth/social/google
   */
  googleLogin: async (idToken: string): Promise<AuthResponse> => {
    try {
      const response = await api.post<AuthResponse>('/auth/social/google', {
        idToken,
      });

      if (response.data.success && response.data.data) {
        // Only set token if it exists (check for both old and new API format)
        const token = response.data.data.token || response.data.data.accessToken;
        if (token) {
          await AsyncStorage.setItem('token', token);
        }
        if (response.data.data.accessToken) {
          await AsyncStorage.setItem('accessToken', response.data.data.accessToken);
        }
        if (response.data.data.refreshToken) {
          await AsyncStorage.setItem('refreshToken', response.data.data.refreshToken);
        }
        if (response.data.data.user) {
          await AsyncStorage.setItem(
            'user',
            JSON.stringify(response.data.data.user),
          );
        }

        return {
          success: true,
          data: response.data.data,
        };
      }

      return {
        success: false,
        message: response.data.message || 'Google login failed',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error?.response?.data?.message || 'Google login failed',
      };
    }
  },

  /**
   * Facebook Login
   * POST /api/auth/social/facebook
   */
  facebookLogin: async (accessToken: string): Promise<AuthResponse> => {
    try {
      const response = await api.post<AuthResponse>('/auth/social/facebook', {
        accessToken,
      });

      if (response.data.success && response.data.data) {
        // Only set token if it exists (check for both old and new API format)
        const token = response.data.data.token || response.data.data.accessToken;
        if (token) {
          await AsyncStorage.setItem('token', token);
        }
        if (response.data.data.accessToken) {
          await AsyncStorage.setItem('accessToken', response.data.data.accessToken);
        }
        if (response.data.data.refreshToken) {
          await AsyncStorage.setItem('refreshToken', response.data.data.refreshToken);
        }
        if (response.data.data.user) {
          await AsyncStorage.setItem(
            'user',
            JSON.stringify(response.data.data.user),
          );
        }

        return {
          success: true,
          data: response.data.data,
        };
      }

      return {
        success: false,
        message: response.data.message || 'Facebook login failed',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error?.response?.data?.message || 'Facebook login failed',
      };
    }
  },

  /**
   * Apple Login
   * POST /api/auth/social/apple
   */
  appleLogin: async (
    idToken: string,
    user?: {
      fullName?: { givenName?: string; familyName?: string };
      email?: string;
    },
  ): Promise<AuthResponse> => {
    try {
      const response = await api.post<AuthResponse>('/auth/social/apple', {
        idToken,
        user,
      });

      if (response.data.success && response.data.data) {
        // Only set token if it exists (check for both old and new API format)
        const token = response.data.data.token || response.data.data.accessToken;
        if (token) {
          await AsyncStorage.setItem('token', token);
        }
        if (response.data.data.accessToken) {
          await AsyncStorage.setItem('accessToken', response.data.data.accessToken);
        }
        if (response.data.data.refreshToken) {
          await AsyncStorage.setItem('refreshToken', response.data.data.refreshToken);
        }
        if (response.data.data.user) {
          await AsyncStorage.setItem(
            'user',
            JSON.stringify(response.data.data.user),
          );
        }

        return {
          success: true,
          data: response.data.data,
        };
      }

      return {
        success: false,
        message: response.data.message || 'Apple login failed',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error?.response?.data?.message || 'Apple login failed',
      };
    }
  },
};

export { authService };
export type { AuthResponse, LoginData, SignupData };
