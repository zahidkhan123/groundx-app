import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Animated,
  TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import Icon from 'react-native-vector-icons/Ionicons';

import AsyncStorage from '@react-native-async-storage/async-storage';
import GradientButton from '../../components/GradientButton';
import { otpSchema, validate } from '../../utils/validation';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const OTPVerificationScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { loadStoredAuth } = useAuth();
  const email = (route.params as any)?.email || '';
  const isPasswordReset = (route.params as any)?.isPasswordReset || false;

  const [otp, setOtp] = useState(['', '', '', '']);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [showSuccess, setShowSuccess] = useState(false);

  const inputRefs = useRef<(TextInput | null)[]>([]);
  const scaleValues = useRef([
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
  ]).current;

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleOtpChange = (index: number, value: string) => {
    if (value && !/^\d+$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    Animated.sequence([
      Animated.spring(scaleValues[index], {
        toValue: 1.2,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
      Animated.spring(scaleValues[index], {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
    ]).start();
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpString = otp.join('');
    const validation = validate(otpSchema, { otp: otpString });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      // No Toast here for OTP error
      const result = await authService.verifyOTP(email, otpString);

      // Check if OTP verification was successful
      if (result && result.success === true) {
        if (isPasswordReset) {
          // For password reset, navigate with email and otp
          navigation.navigate(
            'ResetPassword' as never,
            {
              email,
              otp: otpString,
            } as never,
          );
        } else {
          // Save token and user to AsyncStorage if they exist in the response
          const token = result.data?.token || result.data?.accessToken;
          if (token) {
            await AsyncStorage.setItem('token', token);
            api.defaults.headers.common.Authorization = `Bearer ${token}`;
          }
          if (result.data?.accessToken) {
            await AsyncStorage.setItem('accessToken', result.data.accessToken);
          }
          if (result.data?.refreshToken) {
            await AsyncStorage.setItem('refreshToken', result.data.refreshToken);
          }
          if (result.data?.user) {
            await AsyncStorage.setItem(
              'user',
              JSON.stringify(result.data.user),
            );
          }

          // Reload auth state from AsyncStorage immediately
          // This will update the AuthContext and RootNavigator will switch to MainStack
          // Even if token/user weren't in the response, they might already be in AsyncStorage from registration
          await loadStoredAuth();

          setShowSuccess(true);

          Toast.show({
            type: 'success',
            text1: 'Account Verified!',
            text2: 'Your account has been successfully verified.',
          });

          // RootNavigator will automatically switch to MainStack when isAuthenticated becomes true
          // The navigation happens automatically when the AuthContext state updates
        }
      } else {
        // OTP verification failed - only box border should be red, do not show alert
        setErrors({ otp: result?.message || 'Invalid OTP. Please try again.' });
        setOtp(['', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch {
      // Only show red border, don't show alert
      setErrors({ otp: 'Something went wrong. Please try again.' });
      setOtp(['', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setResendLoading(true);
    try {
      const result = await authService.resendOTP(email);

      if (result.success) {
        setCountdown(60);
        Toast.show({
          type: 'success',
          text1: 'OTP Resent',
          text2: 'A new code has been sent to your email.',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Failed',
          text2: result.message || 'Failed to resend OTP.',
        });
      }
    } catch {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Something went wrong. Please try again.',
      });
    } finally {
      setResendLoading(false);
    }
  };

  if (showSuccess) {
    return (
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.successContainer}>
            <View style={styles.successIconContainer}>
              <Icon name="checkmark-circle" size={120} color="#00CFFF" />
            </View>
            <Text style={styles.successText}>Account Verified!</Text>
            <Text style={styles.successSubtext}>Redirecting to home...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          {/* Back button at top left */}
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Icon name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.title}>Verify Your Account</Text>
              <Text style={styles.subtitle}>
                Enter the 4-digit code sent to{'\n'}
                <Text style={styles.emailText}>{email}</Text>
              </Text>
            </View>

            <View style={styles.otpContainer}>
              {otp.map((digit, index) => {
                return (
                  <Animated.View
                    key={index}
                    style={{ transform: [{ scale: scaleValues[index] }] }}
                  >
                    <TextInput
                      ref={ref => (inputRefs.current[index] = ref)}
                      style={[
                        styles.otpInput,
                        digit && styles.otpInputFilled,
                        errors.otp && styles.otpInputError,
                      ]}
                      value={digit}
                      onChangeText={value => handleOtpChange(index, value)}
                      onKeyPress={({ nativeEvent }) =>
                        handleKeyPress(index, nativeEvent.key)
                      }
                      keyboardType="number-pad"
                      maxLength={1}
                      selectTextOnFocus
                      autoFocus={index === 0}
                    />
                  </Animated.View>
                );
              })}
            </View>
            {/* No error text UI, just show red border on OTP inputs when error */}
            <GradientButton
              title={loading ? 'Verifying' : 'Verify'}
              onPress={handleVerify}
              disabled={loading || otp.some(d => !d)}
              colors={
                otp.every(d => d)
                  ? ['#4F9DED', '#00CFFF']
                  : ['#3b4754', '#2a2d34']
              }
              style={styles.verifyButton}
            />

            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>
                Didn&apos;t receive the code?{' '}
              </Text>
              <TouchableOpacity
                onPress={handleResend}
                disabled={countdown > 0 || resendLoading}
              >
                <Text
                  style={[
                    styles.resendLink,
                    (countdown > 0 || resendLoading) &&
                      styles.resendLinkDisabled,
                  ]}
                >
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#9cabba',
    textAlign: 'center',
    lineHeight: 24,
  },
  emailText: {
    color: '#00CFFF',
    fontWeight: '600',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  otpInput: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  otpInputFilled: {
    borderColor: '#00CFFF',
    backgroundColor: 'rgba(0, 207, 255, 0.1)',
  },
  otpInputError: {
    borderColor: '#FF3B30',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 16,
  },
  verifyButton: {
    width: '100%',
    marginBottom: 24,
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resendText: {
    color: '#9cabba',
    fontSize: 14,
  },
  resendLink: {
    color: '#00CFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  resendLinkDisabled: {
    color: '#666',
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  successIconContainer: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    borderRadius: 100,
    backgroundColor: 'rgba(0, 207, 255, 0.1)',
    borderWidth: 3,
    borderColor: 'rgba(0, 207, 255, 0.3)',
  },
  successText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 20,
  },
  successSubtext: {
    fontSize: 16,
    color: '#9cabba',
    marginTop: 8,
  },
});

export default OTPVerificationScreen;
