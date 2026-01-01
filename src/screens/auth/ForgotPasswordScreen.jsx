import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
  // Image, // Commented out - using AnimatedLogo instead
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

import Input from '../../components/Input';
import GradientButton from '../../components/GradientButton';
import { forgotPasswordSchema, validate } from '../../utils/validation';
import { authService } from '../../services/authService';
import AnimatedLogo from '../../components/AnimatedLogo';

const ForgotPasswordScreen = () => {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const buttonScale = useRef(new Animated.Value(1)).current;

  const handleSubmit = async () => {
    // Validate form
    const validation = validate(forgotPasswordSchema, { email });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const result = await authService.forgotPassword(email);

      if (result.success) {
        // Toast.show({
        //   type: 'success',
        //   text1: 'Code Sent!',
        //   text2: result.message || 'Password reset code sent to your email.',
        // });

        // Navigate to OTP Verification screen
        navigation.navigate('OTPVerification', {
          email,
          isPasswordReset: true,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Failed',
          text2:
            result.message || 'Failed to send reset code. Please try again.',
        });
      }
    } catch {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Something went wrong. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleButtonPress = () => {
    Animated.sequence([
      Animated.spring(buttonScale, {
        toValue: 0.95,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
      Animated.spring(buttonScale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
    ]).start();
    handleSubmit();
  };

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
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
            <Text style={styles.title}>Forgot Password?</Text>
            <Text style={styles.subtitle}>
              Enter your email address and we'll send you a code to reset your
              password.
            </Text>
          </View>

          <View style={styles.formContainer}>
            <Input
              label="Email"
              value={email}
              onChangeText={text => {
                setEmail(text);
                if (errors.email) setErrors({ ...errors, email: '' });
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={errors.email}
            />

            <TouchableOpacity
              style={[styles.loginButton, loading && styles.buttonDisabled]}
              onPress={handleButtonPress}
              disabled={loading}
            >
              {loading ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                  <ActivityIndicator size="small" color="#fff" style={{ marginRight: 10 }} />
                  <Text style={{ color: '#fff', fontWeight: 'bold' }}>Sending code...</Text>
                </View>
              ) : (
                <Text style={styles.buttonText}>Send Code</Text>
              )}
            </TouchableOpacity>

            <View style={styles.backContainer}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.backLink}>Back to Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
      <Toast position="top" topOffset={50} visibilityTime={3500} />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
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
    paddingHorizontal: 20,
  },
  formContainer: {
    flex: 1,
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
  backContainer: {
    alignItems: 'center',
  },
  backLink: {
    color: '#00CFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  skeletonContainer: {
    padding: 20,
  },
  skeletonHeader: {
    width: '70%',
    height: 32,
    borderRadius: 8,
    marginBottom: 40,
    alignSelf: 'center',
  },
  skeletonInput: {
    width: '100%',
    height: 56,
    borderRadius: 12,
    marginBottom: 20,
  },
  skeletonButton: {
    width: '100%',
    height: 56,
    borderRadius: 14,
    marginTop: 20,
  },
});

export default ForgotPasswordScreen;
