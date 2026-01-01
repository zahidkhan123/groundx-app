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
  ActivityIndicator,
  // Image, // Commented out - using AnimatedLogo instead
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, CommonActions } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import Icon from 'react-native-vector-icons/Ionicons';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { otpSchema, validate } from '../../utils/validation';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import AnimatedLogo from '../../components/AnimatedLogo';

const OTPVerificationScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { loadStoredAuth, isAuthenticated, logout, updateUserVerification, refreshUser } = useAuth();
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

  // Call verify automatically as soon as all 4 OTP fields are filled
  // useEffect(() => {
  //   const otpString = otp.join('');
  //   // Only trigger if all filled (no '') and no loading, and no error
  //   if (
  //     otpString.length === 4 &&
  //     otp.every(d => d.length === 1) 
  //   ) {
  //     handleVerify();
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [otp]);

  const handleOtpChange = (index: number, value: string) => {
    if (value && !/^\d+$/.test(value)) return;

    // Clear errors when user starts typing new OTP
    if (errors.otp) {
      setErrors({});
    }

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

  const handleOtpFocus = (index: number) => {
    // Clear the field when user focuses on it if it already has a value
    if (otp[index]) {
      const newOtp = [...otp];
      newOtp[index] = '';
      setOtp(newOtp);
      // Clear errors when user focuses on a field
      if (errors.otp) {
        setErrors({});
      }
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    console.log('🔐 handleVerify called');
    const otpString = otp.join('');
    console.log('🔐 otpString:', otpString);

    // Check if all fields are filled
    if (otpString.length !== 4) {
      setErrors({ otp: 'Please enter the complete 4-digit code' });
      return;
    }

    const validation = validate(otpSchema, { otp: otpString });
console.log('validation errors:', validation.errors);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setLoading(true);

    console.log('🔐 Starting OTP verification:', { email, otp: otpString });

    try {
      console.log('📞 Calling authService.verifyOTP...');
      const result = await authService.verifyOTP(email, otpString);
      console.log('✅ verifyOTP response received:', result);

      if (result && result.success === true) {
        if (isPasswordReset) {
          navigation.navigate(
            'ResetPassword' as never,
            {
              email,
              otp: otpString,
            } as never,
          );
        } else {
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

          // Get user data before updating auth state
          const storedUser = await AsyncStorage.getItem('user');
          let user = null;
          if (storedUser) {
            user = JSON.parse(storedUser);
          }

          // Update user verification status using AuthContext
          if (user) {
            user.isVerified = true;
            user.verifiedAt = new Date().toISOString();
            await AsyncStorage.setItem('user', JSON.stringify(user));
            // Update AuthContext state
            await updateUserVerification(true);
          }

          setShowSuccess(true);

          Toast.show({
            type: 'success',
            text1: 'Account Verified!',
            text2: 'Your account has been successfully verified.',
          });

          // Refresh auth state to ensure RootNavigator has latest user data
          await refreshUser();

          // Navigate based on profile completion status
          // RootNavigator will handle navigation, but we need to navigate within AuthStack
          if (user && !user.isProfileCompleted) {
            // Profile not completed - navigate to RoleSelection in AuthStack
            // Use CommonActions.reset to replace the entire stack and prevent back navigation
            setTimeout(() => {
              try {
                navigation.dispatch(
                  CommonActions.reset({
                    index: 0,
                    routes: [
                      { 
                        name: 'RoleSelection', 
                        params: { userId: user._id || user.id } 
                      }
                    ],
                  })
                );
              } catch (error) {
                console.error('Navigation error:', error);
                // Fallback: try regular navigate
                navigation.navigate('RoleSelection' as never, { userId: user._id || user.id } as never);
              }
            }, 1500);
          } else {
            // Profile already completed - RootNavigator will automatically switch to MainStack
            // No manual navigation needed, just wait a bit for state to update
            setTimeout(() => {
              // RootNavigator should detect the change and switch to MainStack
            }, 500);
          }
        }
      } else {
        console.log('❌ OTP verification failed:', result);
        setErrors({ otp: result?.message || 'Invalid OTP. Please try again.' });
        setOtp(['', '', '', '']);
        setTimeout(() => {
          inputRefs.current[0]?.focus();
        }, 100);
      }
    } catch (error: any) {
      console.error('❌ OTP verification error:', error);
      console.error('Error details:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
        config: error?.config,
      });
      const errorMessage = 
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong. Please try again.';
      setErrors({ otp: errorMessage });
      setOtp(['', '', '', '']);
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setResendLoading(true);
    try {
      // For password reset, use forgotPassword endpoint to resend OTP
      // For registration/verification, use resendOTP endpoint
      const result = isPasswordReset 
        ? await authService.forgotPassword(email)
        : await authService.resendOTP(email);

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
              onPress={async () => {
                if (isAuthenticated && !isPasswordReset) {
                  await logout();
                  navigation.dispatch(
                    CommonActions.reset({
                      index: 0,
                      routes: [{ name: 'Login' as never }],
                    })
                  );
                } else {
                  if (navigation.canGoBack()) {
                    navigation.goBack();
                  } else {
                    navigation.dispatch(
                      CommonActions.reset({
                        index: 0,
                        routes: [{ name: 'Login' as never }],
                      })
                    );
                  }
                }
              }}
              activeOpacity={0.7}
            >
              <Icon name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.logoContainer}>
              {/* <AnimatedLogo size={120} ballSize={24} /> */}
              {/* Old logo code - commented out
              <Image
                source={require('../../assets/images/logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
              */}
            </View>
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
                      ref={(ref) => {
                        inputRefs.current[index] = ref;
                      }}
                      style={[
                        styles.otpInput,
                        digit && styles.otpInputFilled,
                        errors.otp && styles.otpInputError,
                      ]}
                      value={digit}
                      onChangeText={value => handleOtpChange(index, value)}
                      onFocus={() => handleOtpFocus(index)}
                      onKeyPress={({ nativeEvent }) =>
                        handleKeyPress(index, nativeEvent.key)
                      }
                      keyboardType="number-pad"
                      maxLength={1}
                      selectTextOnFocus={false}
                      autoFocus={index === 0}
                    />
                  </Animated.View>
                );
              })}
            </View>
            {/* No error text UI, just show red border on OTP inputs when error */}
            <TouchableOpacity
              style={[
                styles.loginButton,
                (loading || otp.some(d => !d)) && styles.buttonDisabled,
              ]}
              onPress={handleVerify}
              disabled={loading || otp.some(d => !d)}
            >
              {loading ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                  <ActivityIndicator size="small" color="#fff" style={{ marginRight: 10 }} />
                  <Text style={{ color: '#fff', fontWeight: 'bold' }}>Verifying...</Text>
                </View>
              ) : (
                <Text style={styles.buttonText}>Verify</Text>
              )}
            </TouchableOpacity>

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
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  // Old logo style - commented out
  // logo: {
  //   width: 120,
  //   height: 120,
  // },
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
  loginButton: {
    backgroundColor: '#4F9DED',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 24,
    width: '100%',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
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
