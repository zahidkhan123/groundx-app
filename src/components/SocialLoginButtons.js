import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { LoginManager, AccessToken } from 'react-native-fbsdk-next';
import appleAuth from '@invertase/react-native-apple-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import Toast from 'react-native-toast-message';
import { GOOGLE_AUTH_CONFIG } from '../config/googleAuth';

// SVG Logo Components
const GoogleLogo = ({ size = 20 }) => (
  <View style={{ width: size, height: size }}>
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <Path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <Path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <Path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </Svg>
  </View>
);

const FacebookLogo = ({ size = 20 }) => (
  <View style={{ width: size, height: size }}>
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill="#1877F2"
        d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
      />
    </Svg>
  </View>
);

const AppleLogo = ({ size = 20 }) => (
  <View style={{ width: size, height: size }}>
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill="#FFFFFF"
        d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"
      />
    </Svg>
  </View>
);

const SocialLoginButtons = ({ onSuccess }) => {
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(null); // 'google', 'facebook', 'apple', or null
  const [googleConfigured, setGoogleConfigured] = useState(false);

  // Configure Google Sign-In on component mount
  useEffect(() => {
    try {
      const config = {
        webClientId: GOOGLE_AUTH_CONFIG.webClientId,
        offlineAccess: true, // Required to get idToken on iOS
        scopes: ['openid', 'profile', 'email'], // Explicitly request scopes for idToken
      };

      // Add iOS client ID if on iOS platform
      if (Platform.OS === 'ios' && GOOGLE_AUTH_CONFIG.iosClientId) {
        config.iosClientId = GOOGLE_AUTH_CONFIG.iosClientId;
      }

      GoogleSignin.configure(config);
      setGoogleConfigured(true);
      console.log('Google Sign-In configured:', {
        webClientId: GOOGLE_AUTH_CONFIG.webClientId,
        iosClientId: Platform.OS === 'ios' ? GOOGLE_AUTH_CONFIG.iosClientId : 'N/A',
        offlineAccess: true,
      });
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
          const hasPlayServices = await GoogleSignin.hasPlayServices({
            showPlayServicesUpdateDialog: true,
          });
          console.log('Google Play Services check:', hasPlayServices);
        } catch (playServicesError) {
          console.error('Google Play Services error:', {
            message: playServicesError.message,
            code: playServicesError.code,
            error: playServicesError,
          });
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: playServicesError.message || 'Google Play Services not available',
            position: 'top',
          });
          setLoading(null);
          return;
        }
      }

      // Check if user is already signed in (iOS sometimes caches sign-in)
      // Try to get current user to check if already signed in
      try {
        const currentUser = await GoogleSignin.getCurrentUser();
        if (currentUser) {
          // Sign out first to get fresh tokens
          try {
            await GoogleSignin.signOut();
          } catch (signOutError) {
            console.log('Sign out error (non-critical):', signOutError);
          }
        }
      } catch (checkError) {
        // Not signed in or error checking - continue with sign in
        console.log('No existing sign-in found, proceeding with new sign-in');
      }

      // Sign in
      console.log('Starting Google Sign-In...', {
        platform: Platform.OS,
        webClientId: GOOGLE_AUTH_CONFIG.webClientId,
        configured: googleConfigured,
      });
      
      const userInfo = await GoogleSignin.signIn();
      console.log('Google Sign-In userInfo:', JSON.stringify(userInfo, null, 2));

      if (!userInfo) {
        throw new Error('No user info returned from Google Sign-In');
      }

      // Get idToken - on Android it should be in userInfo, on iOS we might need to fetch it
      let idToken = userInfo.idToken;
      console.log('Initial idToken check:', {
        hasIdToken: !!idToken,
        platform: Platform.OS,
        userInfoKeys: Object.keys(userInfo || {}),
      });
      
      if (!idToken) {
        // Try to get tokens from the current user
        try {
          const tokens = await GoogleSignin.getTokens();
          console.log('Google Sign-In tokens:', tokens);
          idToken = tokens?.idToken || tokens?.id_token;
          
          // If still no idToken, try getting current user
          if (!idToken) {
            const currentUser = await GoogleSignin.getCurrentUser();
            console.log('Google Sign-In current user:', currentUser);
            idToken = currentUser?.idToken;
          }
        } catch (tokenError) {
          console.error('Error getting tokens:', {
            message: tokenError.message,
            code: tokenError.code,
            platform: Platform.OS,
          });
        }
      }
      
      console.log('Final idToken:', idToken ? 'Present' : 'Missing');

      if (idToken) {
        const result = await authService.googleLogin(idToken);

        if (result.success && result.data) {
          // Store user data and tokens from social login response
          const { user: userData, accessToken, refreshToken, token } = result.data;
          
          if (accessToken || token) {
            const authToken = accessToken || token;
            await AsyncStorage.setItem('accessToken', authToken);
            await AsyncStorage.setItem('token', authToken);
            api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
          }
          
          if (refreshToken) {
            await AsyncStorage.setItem('refreshToken', refreshToken);
          }
          
          if (userData) {
            await AsyncStorage.setItem('user', JSON.stringify(userData));
            // Update auth context state
            await refreshUser();
          }

          Toast.show({
            type: 'success',
            text1: 'Welcome!',
            text2: 'Google login successful',
            position: 'top',
          });

          // Don't call onSuccess here - let RootNavigator handle navigation
          // based on verification and profile completion status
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
        // Developer Error - usually means SHA-1 not configured for Android
        if (Platform.OS === 'android') {
          errorMessage =
            'Developer Error: SHA-1 certificate fingerprint not configured. ' +
            'Please add SHA-1 to Google Cloud Console for package: com.playlio. ' +
            'See ANDROID_GOOGLE_SIGNIN_FIX.md for instructions.';
        } else {
          errorMessage =
            'Google Sign-In is not configured. Please check your configuration.';
        }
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
          // Store user data and tokens from social login response
          const { user: userData, accessToken, refreshToken, token } = authResult.data;
          
          if (accessToken || token) {
            const authToken = accessToken || token;
            await AsyncStorage.setItem('accessToken', authToken);
            await AsyncStorage.setItem('token', authToken);
            api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
          }
          
          if (refreshToken) {
            await AsyncStorage.setItem('refreshToken', refreshToken);
          }
          
          if (userData) {
            await AsyncStorage.setItem('user', JSON.stringify(userData));
            // Update auth context state
            await refreshUser();
          }

          Toast.show({
            type: 'success',
            text1: 'Welcome!',
            text2: 'Facebook login successful',
            position: 'top',
          });

          // Don't call onSuccess here - let RootNavigator handle navigation
          // based on verification and profile completion status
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

      // Format user data for backend
      // Backend expects: { email?: string, fullName?: { givenName?: string, familyName?: string } }
      // Note: Apple only provides fullName on the FIRST login. Subsequent logins won't have it.
      let formattedUser = undefined;
      
      // Helper to check if a string has actual content (not empty or just whitespace)
      const hasValue = (str) => str && typeof str === 'string' && str.trim().length > 0;
      
      // Extract name values, converting empty strings to undefined
      const givenName = fullName?.givenName && hasValue(fullName.givenName) 
        ? fullName.givenName.trim() 
        : undefined;
      const familyName = fullName?.familyName && hasValue(fullName.familyName) 
        ? fullName.familyName.trim() 
        : undefined;
      
      // Only include user object if we have email or valid name data
      const hasEmail = email && hasValue(email);
      const hasName = givenName || familyName;
      
      if (hasEmail || hasName) {
        formattedUser = {};
        
        // Add email if available
        if (hasEmail) {
          formattedUser.email = email.trim();
        }
        
        // Add fullName object if we have at least one name part
        if (hasName) {
          formattedUser.fullName = {};
          if (givenName) {
            formattedUser.fullName.givenName = givenName;
          }
          if (familyName) {
            formattedUser.fullName.familyName = familyName;
          }
        }
      }

      const result = await authService.appleLogin(identityToken, formattedUser);

      if (result.success && result.data) {
        // Store user data and tokens from social login response
        const { user: userData, accessToken, refreshToken, token } = result.data;
        
        if (accessToken || token) {
          const authToken = accessToken || token;
          await AsyncStorage.setItem('accessToken', authToken);
          await AsyncStorage.setItem('token', authToken);
          api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
        }
        
        if (refreshToken) {
          await AsyncStorage.setItem('refreshToken', refreshToken);
        }
        
        if (userData) {
          await AsyncStorage.setItem('user', JSON.stringify(userData));
          // Update auth context state
          await refreshUser();
        }

        Toast.show({
          type: 'success',
          text1: 'Welcome!',
          text2: 'Apple login successful',
          position: 'top',
        });

        // Don't call onSuccess here - let RootNavigator handle navigation
        // based on verification and profile completion status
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
                <GoogleLogo size={20} />
              </View>
              <View style={styles.textSpacer} />
              <Text style={styles.buttonText}>Continue with Google</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Facebook Button */}
        {/* <TouchableOpacity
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
                <FacebookLogo size={20} />
              </View>
              <View style={styles.textSpacer} />
              <Text style={styles.buttonText}>Continue with Facebook</Text>
            </View>
          )}
        </TouchableOpacity> */}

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
                  <AppleLogo size={20} />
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
