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
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import CountryPicker from 'react-native-country-picker-modal';
import Toast from 'react-native-toast-message';
import Joi from 'joi';

import Input from '../../components/Input';
import GradientButton from '../../components/GradientButton';
import { validate } from '../../utils/validation';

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

// Validation schema for step 1
const step1Schema = Joi.object({
  fullName: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name must not exceed 50 characters',
    'string.empty': 'Full name is required',
    'any.required': 'Full name is required',
  }),
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      'string.email': 'Please enter a valid email address',
      'string.empty': 'Email is required',
      'any.required': 'Email is required',
    }),
  phoneNumber: Joi.string()
    .pattern(
      /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
    )
    .required()
    .messages({
      'string.pattern.base': 'Please enter a valid phone number',
      'string.empty': 'Phone number is required',
      'any.required': 'Phone number is required',
    }),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters',
      'string.pattern.base':
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      'string.empty': 'Password is required',
      'any.required': 'Password is required',
    }),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Passwords do not match',
    'string.empty': 'Please confirm your password',
    'any.required': 'Please confirm your password',
  }),
});

const RegisterScreen1 = () => {
  const navigation = useNavigation();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [countryCode, setCountryCode] = useState({
    cca2: 'US',
    callingCode: '1',
    name: 'United States',
    flag: '🇺🇸',
  });
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const buttonScale = useRef(new Animated.Value(1)).current;

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const handleNext = () => {
    const validation = validate(step1Schema, formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});

    // Animate button press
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
    ]).start(() => {
      // Navigate to step 2 with form data
      navigation.navigate('Register2', {
        step1Data: {
          ...formData,
          countryCode,
        },
      });
    });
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
            <View style={styles.progressIndicator}>
              <View style={styles.progressStep}>
                <View style={styles.progressStepCompleted}>
                  <Icon name="checkmark" size={18} color="#000000" />
                </View>
                <Text style={styles.progressStepTextCompleted}>Interests</Text>
              </View>
              <View style={styles.progressLine} />
              <View style={styles.progressStep}>
                <View style={styles.progressStepActive} />
                <Text style={styles.progressStepText}>Sign Up</Text>
              </View>
            </View>
            <Text style={styles.title}>Create your Playlio Account</Text>
            <Text style={styles.subtitle}>Step 1 of 2: Basic Information</Text>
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

            <View style={styles.phoneContainer}>
              <Text style={styles.phoneLabel}>Country Code</Text>
              <TouchableOpacity
                style={styles.countryCodeButton}
                onPress={() => setShowCountryPicker(true)}
                activeOpacity={0.7}
              >
                <View style={styles.countryInfoContainer}>
                  <Text style={styles.countryFlagText}>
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

            <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
              <GradientButton
                title="Continue"
                onPress={handleNext}
                colors={['#4F9DED', '#00CFFF']}
                style={styles.nextButton}
              />
            </Animated.View>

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
            emoji: country.emoji,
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
    alignItems: 'flex-start',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 36,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#9cabba',
    textAlign: 'center',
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
    minWidth: 80,
  },
  countryFlagText: {
    fontSize: 22,
    marginRight: 8,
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
  nextButton: {
    width: '100%',
    marginBottom: 24,
    marginTop: 8,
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
  progressIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    width: '100%',
  },
  progressStep: {
    alignItems: 'center',
    flex: 1,
  },
  progressStepActive: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#00CFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  progressStepCompleted: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#00FFA3',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  progressStepInactive: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    marginBottom: 4,
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 8,
    marginBottom: 18,
  },
  progressStepText: {
    fontSize: 10,
    color: '#00CFFF',
    fontWeight: '600',
  },
  progressStepTextCompleted: {
    fontSize: 10,
    color: '#00FFA3',
    fontWeight: '600',
  },
  progressStepTextInactive: {
    fontSize: 10,
    color: '#9cabba',
  },
});

export default RegisterScreen1;
