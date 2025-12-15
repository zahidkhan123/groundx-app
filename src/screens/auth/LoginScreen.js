import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Input from '../../components/Input';
import GradientButton from '../../components/GradientButton';
import SocialLoginButtons from '../../components/SocialLoginButtons';
import { loginSchema, validate } from '../../utils/validation';
import { login as loginAPI } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';

const LoginScreen = () => {
  const navigation = useNavigation();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const buttonScale = useRef(new Animated.Value(1)).current;

  const handleLogin = async () => {
    // Validate form
    const validation = validate(loginSchema, { email, password });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const result = await loginAPI({ email, password });
      console.log('Login result:', result);
      if (result.success && result.data) {
        // Save tokens to AsyncStorage
        if (result.data.accessToken) {
          await AsyncStorage.setItem('accessToken', result.data.accessToken);
          await AsyncStorage.setItem('token', result.data.accessToken); // Legacy support
        }
        if (result.data.refreshToken) {
          await AsyncStorage.setItem('refreshToken', result.data.refreshToken);
        }
        if (result.data.user) {
          await AsyncStorage.setItem('user', JSON.stringify(result.data.user));
        }

        // Update auth context
        await login(email, password);

        Toast.show({
          type: 'success',
          text1: 'Welcome back!',
          text2: 'You have successfully logged in.',
          position: 'top',
        });
      } else {
        console.log('Login error:', result.message);
        setLoading(false);
        Toast.show({
          type: 'error',
          text1: 'Login Failed',
          text2: result?.message || 'Invalid email or password',
          position: 'top',
          visibilityTime: 3000,
          autoHide: true,
        });
      }
    } catch (error) {
      console.log('error', error);
      setLoading(false);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2:
          error?.response?.data?.message ||
          error?.message ||
          'Something went wrong. Please try again.',
        position: 'top',
        visibilityTime: 3000,
        autoHide: true,
      });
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
    handleLogin();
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
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in to continue</Text>
          </View>

          <View style={styles.formContainer}>
            <Input
              label="Email or Phone Number"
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

            <Input
              label="Password"
              value={password}
              onChangeText={text => {
                setPassword(text);
                if (errors.password) setErrors({ ...errors, password: '' });
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="password"
              error={errors.password}
              rightIcon={showPassword ? 'eye-off' : 'eye'}
              onRightIconPress={() => setShowPassword(!showPassword)}
            />

            <TouchableOpacity
              style={styles.forgotPassword}
              onPress={() => navigation.navigate('ForgotPassword')}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
              <GradientButton
                title={
                  loading ? (
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ActivityIndicator
                        size="small"
                        color="#fff"
                        style={{ marginRight: 10 }}
                      />
                      <Text style={{ color: '#fff', fontWeight: 'bold' }}>
                        Signing in...
                      </Text>
                    </View>
                  ) : (
                    'Login'
                  )
                }
                onPress={handleButtonPress}
                disabled={loading}
                colors={['#4F9DED', '#00CFFF']}
                style={styles.loginButton}
              />
            </Animated.View>

            <SocialLoginButtons
              onSuccess={() => {
                // Navigation will be handled by AuthContext
              }}
            />

            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                <Text style={styles.registerLink}>Create an Account</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      {/* Toast notification display component */}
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
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#9cabba',
    textAlign: 'center',
  },
  formContainer: {
    flex: 1,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotPasswordText: {
    color: '#00CFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  loginButton: {
    width: '100%',
    marginBottom: 24,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    color: '#9cabba',
    fontSize: 14,
  },
  registerLink: {
    color: '#00CFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  skeletonContainer: {
    padding: 20,
  },
  skeletonHeader: {
    width: '60%',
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

export default LoginScreen;
