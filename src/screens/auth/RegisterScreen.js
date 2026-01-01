import React, { useState, useEffect, useRef } from 'react';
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
import Icon from 'react-native-vector-icons/Ionicons';
import CountryPicker from 'react-native-country-picker-modal';
import Toast from 'react-native-toast-message';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Input from '../../components/Input';
import Dropdown from '../../components/Dropdown';
import GradientButton from '../../components/GradientButton';
import SocialLoginButtons from '../../components/SocialLoginButtons';
import { signupSchema, validate } from '../../utils/validation';
import { authService } from '../../services/authService';
import { getAppConfig } from '../../services/appConfig';

// FLAG IS ALSO SHOWING IN THE LEFT BOTTOM CORNER:
// This typically happens because `react-native-country-picker-modal` renders a floating country flag icon in the bottom left (by default)
// when the `withFlagButton` prop is `true` or when `withCountryNameButton` is enabled.
// In your usage, you have: withCountryNameButton={false} (good), but you do NOT set withFlagButton or withFlagButton={false}.
//
// To FIX the floating bottom flag, explicitly disable the extra floating flag button by adding `withFlagButton={false}` to your CountryPicker.
// See the fix below in the CountryPicker props.

// Sports will be loaded from app config

const roles = [
  { label: 'Player', value: 'Player' },
  { label: 'Team Owner', value: 'Team Owner' },
  { label: 'Ground Owner', value: 'Ground Owner' },
  { label: 'Umpire', value: 'Umpire' },
  { label: 'Tournament Organizer', value: 'Tournament Organizer' },
];

const genders = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
  { label: 'Other', value: 'Other' },
];

const getCountryNameFromObject = country => {
  if (typeof country.name === 'object') {
    if (country.name.common) {
      return country.name.common;
    }
    if (country.name.en) {
      return country.name.en;
    }
    const nameVal = Object.values(country.name).find(
      val => typeof val === 'string',
    );
    return nameVal ? nameVal : '';
  }
  return country.name || '';
};

const getFlagCharacter = country => {
  if (
    typeof country.flag === 'string' &&
    country.flag.startsWith('data:image')
  ) {
    if (country.emoji) {
      return country.emoji;
    }
    const codePoints = country.cca2
      .toUpperCase()
      .split('')
      .map(char => 127397 + char.charCodeAt());
    return String.fromCodePoint(...codePoints);
  }
  if (country.emoji) return country.emoji;
  return typeof country.flag === 'string' ? country.flag : '';
};

const RegisterScreen = () => {
  const navigation = useNavigation();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    city: '',
    role: '',
    gender: '',
    favoriteSports: [],
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Clean countryCode state for country name and flag (ensure only proper emoji, not base64 string)
  const [countryCode, setCountryCode] = useState({
    cca2: 'US',
    callingCode: '1',
    name: 'United States',
    flag: '🇺🇸',
  });
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [availableSports, setAvailableSports] = useState([]);
  const [loadingSports, setLoadingSports] = useState(true);

  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loadSports = async () => {
      try {
        setLoadingSports(true);
        const config = await getAppConfig();
        // Convert config sports to format expected by component
        const sportsList = config.sports.map(sport => ({
          id: sport._id,
          name: sport.name,
        }));
        setAvailableSports(sportsList);
        
        // Also check for stored selected interests
        const stored = await AsyncStorage.getItem('selectedInterests');
        if (stored) {
          const selectedIds = JSON.parse(stored);
          // Filter to only include sports that exist in config
          const validSelectedIds = selectedIds.filter(id => 
            sportsList.some(s => s.id === id)
          );
          if (validSelectedIds.length > 0) {
            handleInputChange('favoriteSports', validSelectedIds);
          }
        }
      } catch (error) {
        console.error('Error loading sports:', error);
        // Fallback to empty array if config fails
        setAvailableSports([]);
      } finally {
        setLoadingSports(false);
      }
    };
    loadSports();
  }, []);

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const toggleSport = sportId => {
    const updated = formData.favoriteSports.includes(sportId)
      ? formData.favoriteSports.filter(id => id !== sportId)
      : [...formData.favoriteSports, sportId];
    handleInputChange('favoriteSports', updated);
  };

  const handleSignup = async () => {
    const validation = validate(signupSchema, formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const signupData = {
        ...formData,
        phoneNumber: `+${countryCode.callingCode}${formData.phoneNumber}`,
      };

      const result = await authService.signup(signupData);

      if (result.success) {
        Toast.show({
          type: 'success',
          text1: 'Account Created!',
          text2: 'Please verify your email with the OTP code.',
          position: 'top',
        });
        navigation.navigate('OTPVerification', {
          email: formData.email,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Signup Failed',
          text2: result.message || 'Please try again.',
          position: 'top',
        });
      }
    } catch {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Something went wrong. Please try again.',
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
    handleSignup();
  };

  // if (loading) {
  //   return (
  //     <LinearGradient
  //       colors={['#000000', '#0d0d3a', '#1a1a2e']}
  //       style={styles.container}
  //     >
  //       <ScrollView contentContainerStyle={styles.scrollContent}>
  //         <SkeletonPlaceholder
  //           backgroundColor="rgba(255, 255, 255, 0.05)"
  //           highlightColor="rgba(255, 255, 255, 0.1)"
  //         >
  //           <View style={styles.skeletonContainer}>
  //             <View style={styles.skeletonHeader} />
  //             <View style={styles.skeletonInput} />
  //             <View style={styles.skeletonInput} />
  //             <View style={styles.skeletonInput} />
  //             <View style={styles.skeletonButton} />
  //           </View>
  //         </SkeletonPlaceholder>
  //       </ScrollView>
  //     </LinearGradient>
  //   );
  // }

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
            <Text style={styles.title}>Create your Playlio Account</Text>
          </View>

          <View style={styles.formContainer}>
            <Input
              label="Full Name"
              value={formData.fullName}
              onChangeText={text => handleInputChange('fullName', text)}
              autoCapitalize="words"
              error={errors.fullName}
            />

            <Input
              label="Email"
              value={formData.email}
              onChangeText={text => handleInputChange('email', text)}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={errors.email}
            />

            {/* ======= COUNTRY CODE FIELD WITH FLAG, CODE, NAME ======= */}
            <View style={styles.phoneContainer}>
              <Text style={styles.phoneLabel}>Country Code</Text>
              <TouchableOpacity
                style={styles.countryCodeButton}
                onPress={() => setShowCountryPicker(true)}
                activeOpacity={0.7}
              >
                {/* Style the flag, code, and name inline to ensure flag is always visible */}
                <View style={styles.countryInfoContainer}>
                  <Text style={styles.countryFlagText}>
                    {/* Always show the emoji/flag, fallback to emoji using helper */}
                    {getFlagCharacter(countryCode)}
                  </Text>
                  <Text style={styles.countryCodeText}>
                    +{countryCode.callingCode}
                  </Text>
                  {countryCode.name && (
                    <Text
                      style={styles.countryNameText}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {countryCode.name}
                    </Text>
                  )}
                </View>
                <Icon name="chevron-down" size={16} color="#fff" />
              </TouchableOpacity>
            </View>

            <Input
              label="Phone Number"
              value={formData.phoneNumber}
              onChangeText={text => handleInputChange('phoneNumber', text)}
              keyboardType="phone-pad"
              error={errors.phoneNumber}
            />

            <Input
              label="Password"
              value={formData.password}
              onChangeText={text => handleInputChange('password', text)}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              error={errors.password}
              rightIcon={showPassword ? 'eye-off' : 'eye'}
              onRightIconPress={() => setShowPassword(!showPassword)}
            />

            <Input
              label="Confirm Password"
              value={formData.confirmPassword}
              onChangeText={text => handleInputChange('confirmPassword', text)}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              error={errors.confirmPassword}
              rightIcon={showConfirmPassword ? 'eye-off' : 'eye'}
              onRightIconPress={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
            />

            <Input
              label="City"
              value={formData.city}
              onChangeText={text => handleInputChange('city', text)}
              error={errors.city}
            />

            <Dropdown
              label="Role"
              options={roles}
              value={formData.role}
              onSelect={value => handleInputChange('role', value)}
              placeholder="Select your role"
              error={errors.role}
            />

            <Dropdown
              label="Gender"
              options={genders}
              value={formData.gender}
              onSelect={value => handleInputChange('gender', value)}
              placeholder="Select gender"
              error={errors.gender}
            />

            <View style={styles.sportsContainer}>
              <Text style={styles.sportsLabel}>
                Favorite Sports{' '}
                {errors.favoriteSports && (
                  <Text style={styles.errorText}>
                    * {errors.favoriteSports}
                  </Text>
                )}
              </Text>
              <View style={styles.sportsChips}>
                {availableSports.map(sport => {
                  const isSelected = formData.favoriteSports.includes(sport.id);
                  return (
                    <TouchableOpacity
                      key={sport.id}
                      style={[
                        styles.sportChip,
                        isSelected && styles.sportChipSelected,
                      ]}
                      onPress={() => toggleSport(sport.id)}
                    >
                      <Text
                        style={[
                          styles.sportChipText,
                          isSelected && styles.sportChipTextSelected,
                        ]}
                      >
                        {sport.name}
                      </Text>
                      {isSelected && (
                        <Icon
                          name="checkmark-circle"
                          size={18}
                          color="#00CFFF"
                        />
                      )}
                    </TouchableOpacity>
                  );
                })
                  )}
                </View>
              )}
            </View>

            {loading ? (
              <Animated.View
                style={{
                  transform: [{ scale: buttonScale }],
                  alignItems: 'center',
                  marginVertical: 20,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: 'rgba(0,207,255,0.12)',
                    paddingVertical: 14,
                    paddingHorizontal: 32,
                    borderRadius: 24,
                    borderWidth: 1,
                    borderColor: '#00CFFF',
                    shadowColor: '#00CFFF',
                    shadowOpacity: 0.2,
                    shadowRadius: 10,
                    elevation: 2,
                  }}
                >
                  <Animated.ActivityIndicator
                    size="small"
                    color="#00CFFF"
                    style={{ marginRight: 14 }}
                  />
                  <Text
                    style={{
                      color: '#00CFFF',
                      fontWeight: 'bold',
                      fontSize: 18,
                      letterSpacing: 0.7,
                    }}
                  >
                    Signing you up...
                  </Text>
                </View>
              </Animated.View>
            ) : (
              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <GradientButton
                  title="Sign Up"
                  onPress={handleButtonPress}
                  disabled={loading}
                  colors={['#4F9DED', '#00CFFF']}
                  style={styles.signupButton}
                />
              </Animated.View>
            )}

            <SocialLoginButtons
              onSuccess={() => {
                // Navigation will be handled by AuthContext
              }}
            />

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.loginLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <CountryPicker
        visible={showCountryPicker}
        onSelect={country => {
          setCountryCode({
            cca2: country.cca2,
            callingCode:
              country.callingCode && country.callingCode[0]
                ? country.callingCode[0]
                : '',
            name: getCountryNameFromObject(country),
            flag: getFlagCharacter(country),
            emoji: country.emoji, // Store for potential fallback
          });
          setShowCountryPicker(false);
        }}
        onClose={() => setShowCountryPicker(false)}
        countryCode={countryCode.cca2}
        withFilter
        withFlag
        withCallingCode
        withAlphaFilter
        withCountryNameButton={false}
        withFlagButton={false}
        theme={{
          primaryColor: '#00CFFF',
          primaryColorVariant: '#4F9DED',
          backgroundColor: '#1a1e23',
          onBackgroundTextColor: '#fff',
          fontSize: 16,
        }}
      />

      {/* Toast at top center */}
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
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 36,
  },
  formContainer: {
    flex: 1,
  },
  phoneContainer: {
    marginBottom: 20,
  },
  phoneLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  countryCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    minHeight: 56,
  },
  countryInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    // Add minWidth to promote horizontal visibility for flag
    minWidth: 80,
  },
  countryFlagText: {
    fontSize: 22,
    marginRight: 8,
    // Add minWidth for flag space
    minWidth: 28,
    textAlign: 'center',
  },
  countryCodeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    marginRight: 8,
  },
  countryNameText: {
    color: '#FFFFFF',
    fontSize: 16,
    maxWidth: 120,
    flexShrink: 1,
  },
  sportsContainer: {
    marginBottom: 24,
  },
  sportsLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  sportsChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sportChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 8,
  },
  sportChipSelected: {
    backgroundColor: 'rgba(0, 207, 255, 0.1)',
    borderColor: '#00CFFF',
  },
  sportChipText: {
    color: '#9cabba',
    fontSize: 14,
    marginRight: 6,
  },
  sportChipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  signupButton: {
    width: '100%',
    marginBottom: 24,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  loginText: {
    color: '#9cabba',
    fontSize: 14,
  },
  loginLink: {
    color: '#00CFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  skeletonContainer: {
    padding: 20,
  },
  skeletonHeader: {
    width: '80%',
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
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
  },
  noSportsText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 20,
  },
});

export default RegisterScreen;
