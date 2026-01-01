import { useState, useCallback } from 'react';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';

interface UseOTPVerificationProps {
  email: string;
  onVerificationSuccess?: () => void;
}

export const useOTPVerification = ({
  email,
  onVerificationSuccess,
}: UseOTPVerificationProps) => {
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { loadStoredAuth, refreshUser, updateUserVerification } = useAuth();

  const handleOTPChange = useCallback((newOtp: string[]) => {
    setOtp(newOtp);
    setError(null); // Clear error when user types
  }, []);

  const verifyOTP = useCallback(async () => {
    const otpString = otp.join('');
    
    if (otpString.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await authService.verifyOTP(email, otpString);

      if (result.success) {
        // Update user data in AsyncStorage if provided
        if (result.data?.user) {
          await AsyncStorage.setItem('user', JSON.stringify(result.data.user));
        }
        
        // Update tokens if provided
        if (result.data?.accessToken) {
          await AsyncStorage.setItem('accessToken', result.data.accessToken);
          api.defaults.headers.common['Authorization'] = `Bearer ${result.data.accessToken}`;
        }
        if (result.data?.refreshToken) {
          await AsyncStorage.setItem('refreshToken', result.data.refreshToken);
        }

        // Update user verification status
        await updateUserVerification(true);
        
        // Refresh auth state
        await loadStoredAuth();
        await refreshUser();

        Toast.show({
          type: 'success',
          text1: 'Email Verified!',
          text2: 'Your email has been successfully verified.',
        });

        onVerificationSuccess?.();
      } else {
        setError(result.message || 'Invalid OTP. Please try again.');
        setOtp(Array(4).fill(''));
      }
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        'Something went wrong. Please try again.';
      setError(errorMessage);
      setOtp(Array(4).fill(''));
    } finally {
      setLoading(false);
    }
  }, [otp, email, loadStoredAuth, refreshUser, updateUserVerification, onVerificationSuccess]);

  const resendOTP = useCallback(async () => {
    setResendLoading(true);
    setError(null);

    try {
      const result = await authService.resendOTP(email);

      if (result.success) {
        Toast.show({
          type: 'success',
          text1: 'OTP Resent',
          text2: 'A new code has been sent to your email.',
        });
        setOtp(Array(4).fill(''));
      } else {
        setError(result.message || 'Failed to resend OTP. Please try again.');
      }
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        'Failed to resend OTP. Please try again.';
      setError(errorMessage);
    } finally {
      setResendLoading(false);
    }
  }, [email]);

  const isOTPComplete = otp.every(digit => digit !== '');

  return {
    otp,
    loading,
    resendLoading,
    error,
    isOTPComplete,
    handleOTPChange,
    verifyOTP,
    resendOTP,
  };
};

