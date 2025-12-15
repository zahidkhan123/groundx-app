import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { LoginManager, AccessToken } from 'react-native-fbsdk-next';
import appleAuth from '@invertase/react-native-apple-authentication';
import Icon from 'react-native-vector-icons/Ionicons';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import Toast from 'react-native-toast-message';
import { GOOGLE_AUTH_CONFIG } from '../config/googleAuth';

const SocialLoginButtons = ({ onSuccess }) => {
  const { login } = useAuth();
  const [loading, setLoading] = useState(null); // 'google', 'facebook', 'apple', or null
  const [googleConfigured, setGoogleConfigured] = useState(false);

  // Configure Google Sign-In on component mount
  useEffect(() => {
    try {
      const config = {
        webClientId: GOOGLE_AUTH_CONFIG.webClientId,
      };

      // Add iOS client ID if on iOS platform
      if (Platform.OS === 'ios' && GOOGLE_AUTH_CONFIG.iosClientId) {
        config.iosClientId = GOOGLE_AUTH_CONFIG.iosClientId;
      }

      GoogleSignin.configure(config);
      setGoogleConfigured(true);
    } catch (error) {
      console.error('Failed to configure Google Sign-In:', error);
    }
  }, []);

  useEffect(() => {
    // Check if Google Sign-In is available (only on Android)
    if (Platform.OS === 'android') {
      try {
        GoogleSignin.hasPlayServices({
          showPlayServicesUpdateDialog: false,
        }).catch(() => {
          // Silently fail if Play Services not available
        });
      } catch (error) {
        console.log('Google Sign-In not available:', error.message);
      }
    }
  }, []);

  const handleGoogleLogin = async () => {
    try {
      setLoading('google');

      // Ensure Google Sign-In is configured
      if (!googleConfigured) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Google Sign-In is not configured. Please try again.',
          position: 'top',
        });
        setLoading(null);
        return;
      }

      // Check if device has Google Play Services (Android only)
      if (Platform.OS === 'android') {
        try {
          await GoogleSignin.hasPlayServices({
            showPlayServicesUpdateDialog: true,
          });
        } catch (playServicesError) {
          console.error('Google Play Services error:', playServicesError);
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Google Play Services not available',
            position: 'top',
          });
          setLoading(null);
          return;
        }
      }

      // Sign in
      const userInfo = await GoogleSignin.signIn();
      console.log('Google Sign-In userInfo:', userInfo);

      if (!userInfo) {
        throw new Error('No user info returned from Google Sign-In');
      }

      if (userInfo.idToken) {
        const result = await authService.googleLogin(userInfo.idToken);

        if (result.success && result.data) {
          await login(result.data.user.email, ''); // Social login doesn't need password

          Toast.show({
            type: 'success',
            text1: 'Welcome!',
            text2: 'Google login successful',
            position: 'top',
          });

          if (onSuccess) {
            onSuccess();
          }
        } else {
          console.error('Google login API error:', result);
          Toast.show({
            type: 'error',
            text1: 'Login Failed',
            text2: result.message || 'Google login failed',
            position: 'top',
          });
        }
      } else {
        throw new Error('No ID token received from Google Sign-In');
      }
    } catch (error) {
      console.error('Google login error details:', {
        message: error.message,
        code: error.code,
        error: JSON.stringify(error, null, 2),
      });

      // Handle specific error codes
      let errorMessage = 'Google login failed';
      if (error.code === '10') {
        errorMessage =
          'Google Sign-In is not configured. Please check your configuration.';
      } else if (error.code === '12500') {
        errorMessage = 'Google Sign-In was cancelled';
      } else if (error.code === '7') {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: errorMessage,
        position: 'top',
      });
    } finally {
      setLoading(null);
    }
  };

  const handleFacebookLogin = async () => {
    try {
      setLoading('facebook');

      const result = await LoginManager.logInWithPermissions([
        'public_profile',
        'email',
      ]);

      if (result.isCancelled) {
        Toast.show({
          type: 'info',
          text1: 'Cancelled',
          text2: 'Facebook login was cancelled',
          position: 'top',
        });
        return;
      }

      const data = await AccessToken.getCurrentAccessToken();

      if (data && data.accessToken) {
        const authResult = await authService.facebookLogin(data.accessToken);

        if (authResult.success && authResult.data) {
          await login(authResult.data.user.email, ''); // Social login doesn't need password

          Toast.show({
            type: 'success',
            text1: 'Welcome!',
            text2: 'Facebook login successful',
            position: 'top',
          });

          if (onSuccess) {
            onSuccess();
          }
        } else {
          Toast.show({
            type: 'error',
            text1: 'Login Failed',
            text2: authResult.message || 'Facebook login failed',
            position: 'top',
          });
        }
      }
    } catch (error) {
      console.error('Facebook login error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Facebook login failed',
        position: 'top',
      });
    } finally {
      setLoading(null);
    }
  };

  const handleAppleLogin = async () => {
    try {
      setLoading('apple');

      if (!appleAuth.isSupported) {
        Toast.show({
          type: 'error',
          text1: 'Not Supported',
          text2: 'Apple Sign-In is not supported on this device',
          position: 'top',
        });
        return;
      }

      const appleAuthRequestResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
      });

      if (!appleAuthRequestResponse.identityToken) {
        throw new Error('Apple Sign-In failed - no identity token returned');
      }

      const { identityToken, user, email, fullName } = appleAuthRequestResponse;

      const userData = {
        fullName: fullName
          ? `${fullName.givenName || ''} ${fullName.familyName || ''}`.trim()
          : undefined,
        email: email || undefined,
      };

      const result = await authService.appleLogin(identityToken, userData);

      if (result.success && result.data) {
        await login(result.data.user.email || user, ''); // Social login doesn't need password

        Toast.show({
          type: 'success',
          text1: 'Welcome!',
          text2: 'Apple login successful',
          position: 'top',
        });

        if (onSuccess) {
          onSuccess();
        }
      } else {
        Toast.show({
          type: 'error',
          text1: 'Login Failed',
          text2: result.message || 'Apple login failed',
          position: 'top',
        });
      }
    } catch (error) {
      if (error.code === appleAuth.Error.CANCELED) {
        Toast.show({
          type: 'info',
          text1: 'Cancelled',
          text2: 'Apple Sign-In was cancelled',
          position: 'top',
        });
      } else {
        console.error('Apple login error:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: error.message || 'Apple login failed',
          position: 'top',
        });
      }
    } finally {
      setLoading(null);
    }
  };

  // Always render the component, even if SDKs aren't configured
  return (
    <View style={styles.container}>
      {/* Social Login Divider */}
      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>OR</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* Social Login Buttons - Stacked Vertically */}
      <View style={styles.buttonsContainer}>
        {/* Google Button */}
        <TouchableOpacity
          style={[
            styles.socialButton,
            loading !== null && styles.socialButtonDisabled,
          ]}
          onPress={handleGoogleLogin}
          disabled={loading !== null}
          activeOpacity={0.7}
        >
          {loading === 'google' ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <View style={styles.buttonContent}>
              <View style={styles.iconContainer}>
                {/* Google Icon - Using colored G */}
                <View style={styles.googleIconWrapper}>
                  <Text style={styles.googleIconText}>G</Text>
                </View>
              </View>
              <View style={styles.textSpacer} />
              <Text style={styles.buttonText}>Continue with Google</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Facebook Button */}
        <TouchableOpacity
          style={[
            styles.socialButton,
            loading !== null && styles.socialButtonDisabled,
          ]}
          onPress={handleFacebookLogin}
          disabled={loading !== null}
          activeOpacity={0.7}
        >
          {loading === 'facebook' ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <View style={styles.buttonContent}>
              <View style={styles.iconContainer}>
                <Icon name="logo-facebook" size={20} color="#1877F2" />
              </View>
              <View style={styles.textSpacer} />
              <Text style={styles.buttonText}>Continue with Facebook</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Apple Button (iOS only) */}
        {Platform.OS === 'ios' && (
          <TouchableOpacity
            style={[
              styles.socialButton,
              styles.socialButtonLast,
              loading !== null && styles.socialButtonDisabled,
            ]}
            onPress={handleAppleLogin}
            disabled={loading !== null}
            activeOpacity={0.7}
          >
            {loading === 'apple' ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <View style={styles.buttonContent}>
                <View style={styles.iconContainer}>
                  <Icon name="logo-apple" size={20} color="#FFFFFF" />
                </View>
                <View style={styles.textSpacer} />
                <Text style={styles.buttonText}>Continue with Apple</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 20,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  dividerText: {
    marginHorizontal: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    fontWeight: '500',
  },
  buttonsContainer: {
    // gap: 12, // Not supported in React Native StyleSheet
  },
  socialButton: {
    width: '100%',
    height: 48,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  socialButtonLast: {
    marginBottom: 0,
  },
  socialButtonDisabled: {
    opacity: 0.5,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleIconWrapper: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleIconText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4285F4',
  },
  textSpacer: {
    width: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default SocialLoginButtons;
