import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
  TouchableOpacity,
  ActivityIndicator,
  // Image, // Commented out - using AnimatedLogo instead
} from 'react-native';

import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
// Lottie animation - optional, will show text if animation file not found

import Input from '../../components/Input';
import GradientButton from '../../components/GradientButton';
import { resetPasswordSchema, validate } from '../../utils/validation';
import { authService } from '../../services/authService';
import AnimatedLogo from '../../components/AnimatedLogo';

const ResetPasswordScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { email, otp } = (route.params as any) || {};

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const buttonScale = useRef(new Animated.Value(1)).current;

  const handleSubmit = async () => {
    // Validate form
    const validation = validate(resetPasswordSchema, {
      newPassword,
      confirmPassword,
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      if (!email || !otp) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Missing email or OTP. Please start the reset process again.',
          position: 'top',
        });
        navigation.goBack();
        return;
      }

      const result = await authService.resetPassword(email, otp, newPassword);

      if (result.success) {
        Toast.show({
          type: 'success',
          text1: 'Password Reset!',
          text2: result.message || 'Your password has been reset successfully.',
          position: 'top',
        });
        setTimeout(() => {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' as never }],
          });
        }, 2000);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Failed',
          text2:
            result.message || 'Failed to reset password. Please try again.',
          position: 'top',
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.message || 'Something went wrong. Please try again.',
        position: 'top',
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
            <Text style={styles.title}>Reset Your Password</Text>
            <Text style={styles.subtitle}>Enter your new password below.</Text>
          </View>

          <View style={styles.formContainer}>
            <Input
              label="New Password"
              value={newPassword}
              onChangeText={text => {
                setNewPassword(text);
                if (errors.newPassword)
                  setErrors({ ...errors, newPassword: '' });
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              error={errors.newPassword}
              rightIcon={showPassword ? 'eye-off' : 'eye'}
              onRightIconPress={() => setShowPassword(!showPassword)}
            />

            <View style={styles.passwordHint}>
              <Text style={styles.passwordHintText}>
                Password must contain:
              </Text>
              <Text style={styles.passwordHintItem}>
                • At least 8 characters
              </Text>
              <Text style={styles.passwordHintItem}>
                • One uppercase letter
              </Text>
              <Text style={styles.passwordHintItem}>
                • One lowercase letter
              </Text>
              <Text style={styles.passwordHintItem}>• One number</Text>
              <Text style={styles.passwordHintItem}>
                • One special character (@$!%*?&)
              </Text>
            </View>

            <Input
              label="Confirm New Password"
              value={confirmPassword}
              onChangeText={text => {
                setConfirmPassword(text);
                if (errors.confirmPassword)
                  setErrors({ ...errors, confirmPassword: '' });
              }}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              error={errors.confirmPassword}
              rightIcon={showConfirmPassword ? 'eye-off' : 'eye'}
              onRightIconPress={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
            />

            <TouchableOpacity
              style={[styles.loginButton, loading && styles.buttonDisabled]}
              onPress={handleButtonPress}
              disabled={loading}
            >
              {loading ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                  <ActivityIndicator size="small" color="#fff" style={{ marginRight: 10 }} />
                  <Text style={{ color: '#fff', fontWeight: 'bold' }}>Resetting password...</Text>
                </View>
              ) : (
                <Text style={styles.buttonText}>Reset Password</Text>
              )}
            </TouchableOpacity>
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
  passwordHint: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  passwordHintText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  passwordHintItem: {
    fontSize: 12,
    color: '#9cabba',
    marginBottom: 4,
  },
  loginButton: {
    backgroundColor: '#4F9DED',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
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
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lottie: {
    width: 200,
    height: 200,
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
  successIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#00CFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successIconText: {
    fontSize: 60,
    color: '#000',
    fontWeight: 'bold',
  },
});

export default ResetPasswordScreen;
