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
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Joi from 'joi';

import Input from '../../components/Input';
import Dropdown from '../../components/Dropdown';
import GradientButton from '../../components/GradientButton';
import SearchableDropdown from '../../components/SearchableDropdown';
import { validate, signupSchema } from '../../utils/validation';
import { authService } from '../../services/authService';
import { locationService } from '../../services/locationService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const sports = [
  { id: 'cricket', name: 'Cricket', icon: 'baseball', emoji: '🏏' },
  { id: 'football', name: 'Football', icon: 'football', emoji: '⚽' },
  { id: 'hockey', name: 'Hockey', icon: 'basketball', emoji: '🏑' },
  { id: 'badminton', name: 'Badminton', icon: 'tennisball', emoji: '🏸' },
  { id: 'table_tennis', name: 'Table Tennis', icon: 'tennisball', emoji: '🏓' },
  { id: 'futsal', name: 'Futsal', icon: 'football', emoji: '🥅' },
  { id: 'tennis', name: 'Tennis', icon: 'tennisball', emoji: '🎾' },
  { id: 'volleyball', name: 'Volleyball', icon: 'basketball', emoji: '🏐' },
  { id: 'boxing', name: 'Boxing', icon: 'fitness', emoji: '🥊' },
  { id: 'athletics', name: 'Athletics', icon: 'walk', emoji: '🏃' },
  { id: 'basketball', name: 'Basketball', icon: 'basketball', emoji: '🏀' },
  { id: 'swimming', name: 'Swimming', icon: 'water', emoji: '🏊' },
];

const roles = [
  { label: 'Player', value: 'Player' },
  { label: 'Team Owner', value: 'Team Owner' },
  { label: 'Ground Owner', value: 'Ground Owner' },
  { label: 'Umpire', value: 'Umpire' },
  { label: 'Tournament Organizer', value: 'Tournament Organizer' },
  { label: 'Coach', value: 'Coach' },
  { label: 'Commentator', value: 'Commentator' },
];

const genders = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
  { label: 'Other', value: 'Other' },
];

// Validation schema for step 2
const step2Schema = Joi.object({
  city: Joi.string().required().messages({
    'string.empty': 'City is required',
    'any.required': 'City is required',
  }),
  role: Joi.string()
    .valid(
      'Player',
      'Team Owner',
      'Ground Owner',
      'Umpire',
      'Tournament Organizer',
    )
    .required()
    .messages({
      'any.only': 'Please select a valid role',
      'any.required': 'Role is required',
    }),

  gender: Joi.string().valid('Male', 'Female', 'Other').required().messages({
    'any.only': 'Please select a valid gender',
    'any.required': 'Gender is required',
  }),
  favoriteSports: Joi.array().default([]).messages({
    'array.base': 'Favorite sports must be an array',
  }),
});

const RegisterScreen2 = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { step1Data } = route.params || {};

  const [formData, setFormData] = useState({
    country: '',
    state: '',
    city: '',
    role: '',
    gender: '',
    favoriteSports: [],
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedSports, setSelectedSports] = useState([]);

  // Location data states
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load selected sports
        const stored = await AsyncStorage.getItem('selectedInterests');
        if (stored) {
          const selectedIds = JSON.parse(stored);
          setSelectedSports(selectedIds);
          setFormData(prev => ({
            ...prev,
            favoriteSports: selectedIds,
          }));
        }

        // Load countries for location selection immediately
        console.log('Component mounted, loading countries...');
        await loadCountries();
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (selectedCountry) {
      console.log('Country selected, loading states:', selectedCountry);
      console.log('Country code:', selectedCountry.code);
      loadStates(selectedCountry.code);
      setFormData(prev => ({
        ...prev,
        country: selectedCountry.name,
      }));
    } else {
      setStates([]);
      setCities([]);
      setSelectedState(null);
      setSelectedCity(null);
    }
  }, [selectedCountry]);

  useEffect(() => {
    if (selectedCountry && selectedState) {
      console.log('State selected, loading cities:', selectedState);
      console.log(
        'Country code:',
        selectedCountry.code,
        'State code:',
        selectedState.code,
      );
      loadCities(selectedCountry.code, selectedState.code);
      setFormData(prev => ({
        ...prev,
        state: selectedState.name,
      }));
    } else {
      setCities([]);
      setSelectedCity(null);
    }
  }, [selectedCountry, selectedState]);

  useEffect(() => {
    if (selectedCity) {
      setFormData(prev => ({
        ...prev,
        city: selectedCity.name,
      }));
    }
  }, [selectedCity]);

  const loadCountries = async () => {
    try {
      setLoadingCountries(true);
      console.log('Loading countries...');
      const result = await locationService.getCountries();
      console.log('Countries result:', JSON.stringify(result, null, 2));
      console.log('Result success:', result.success);
      console.log('Result data:', result.data);
      console.log('Data length:', result.data?.length);

      if (result.success && result.data && Array.isArray(result.data)) {
        console.log(`Loaded ${result.data.length} countries`);
        if (result.data.length > 0) {
          console.log('First country:', result.data[0]);
          setCountries(result.data);
        } else {
          console.warn('Countries array is empty');
          Toast.show({
            type: 'error',
            text1: 'No Countries',
            text2: 'No countries found. Please check your connection.',
            position: 'top',
          });
        }
      } else {
        console.error('Failed to load countries:', result.message);
        console.error('Result object:', result);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: result.message || 'Failed to load countries',
          position: 'top',
        });
      }
    } catch (error) {
      console.error('Error loading countries:', error);
      console.error('Error stack:', error.stack);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load countries. Please try again.',
        position: 'top',
      });
    } finally {
      setLoadingCountries(false);
    }
  };

  const loadStates = async countryCode => {
    try {
      setLoadingStates(true);
      console.log('Loading states for country:', countryCode);
      console.log('Selected country object:', selectedCountry);
      const result = await locationService.getStatesByCountry(countryCode);
      console.log('States result:', JSON.stringify(result, null, 2));
      console.log('Result success:', result.success);
      console.log('Result data:', result.data);
      console.log('Data length:', result.data?.length);

      if (result.success && result.data && Array.isArray(result.data)) {
        console.log(`Loaded ${result.data.length} states`);
        if (result.data.length > 0) {
          console.log('First state:', result.data[0]);
          setStates(result.data);
        } else {
          console.warn('States array is empty');
          Toast.show({
            type: 'error',
            text1: 'No States',
            text2: 'No states found for this country.',
            position: 'top',
          });
        }
      } else {
        console.error('Failed to load states:', result.message);
        console.error('Result object:', result);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: result.message || 'Failed to load states',
          position: 'top',
        });
      }
    } catch (error) {
      console.error('Error loading states:', error);
      console.error('Error stack:', error.stack);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load states. Please try again.',
        position: 'top',
      });
    } finally {
      setLoadingStates(false);
    }
  };

  const loadCities = async (countryCode, stateCode) => {
    try {
      setLoadingCities(true);
      console.log(
        'Loading cities for country:',
        countryCode,
        'state:',
        stateCode,
      );
      console.log('Selected state object:', selectedState);
      const result = await locationService.getCitiesByState(
        countryCode,
        stateCode,
      );
      console.log('Cities result:', JSON.stringify(result, null, 2));
      console.log('Result success:', result.success);
      console.log('Result data:', result.data);
      console.log('Data length:', result.data?.length);

      if (result.success && result.data && Array.isArray(result.data)) {
        console.log(`Loaded ${result.data.length} cities`);
        if (result.data.length > 0) {
          console.log('First city:', result.data[0]);
          setCities(result.data);
        } else {
          console.warn('Cities array is empty');
          Toast.show({
            type: 'error',
            text1: 'No Cities',
            text2: 'No cities found for this state.',
            position: 'top',
          });
        }
      } else {
        console.error('Failed to load cities:', result.message);
        console.error('Result object:', result);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: result.message || 'Failed to load cities',
          position: 'top',
        });
      }
    } catch (error) {
      console.error('Error loading cities:', error);
      console.error('Error stack:', error.stack);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load cities. Please try again.',
        position: 'top',
      });
    } finally {
      setLoadingCities(false);
    }
  };

  // Redirect to step 1 if no step1Data
  useEffect(() => {
    if (!step1Data) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please complete step 1 first',
        position: 'top',
      });
      navigation.navigate('Register');
    }
  }, [step1Data, navigation]);

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  // SportChip component matching InterestSelectionScreen design
  const SportChip = ({ sport, isSelected, disabled }) => {
    const scaleAnim = useRef(new Animated.Value(isSelected ? 1.05 : 1)).current;

    useEffect(() => {
      Animated.spring(scaleAnim, {
        toValue: isSelected ? 1.05 : 1,
        useNativeDriver: true,
        friction: 6,
      }).start();
    }, [isSelected]);

    return (
      <Animated.View
        style={[
          styles.chip,
          {
            transform: [{ scale: scaleAnim }],
            shadowColor: isSelected ? '#00CFFF' : 'transparent',
            shadowOpacity: isSelected ? 0.4 : 0,
            shadowRadius: isSelected ? 6 : 0,
            shadowOffset: { width: 0, height: 2 },
            elevation: isSelected ? 6 : 0,
            opacity: disabled ? 0.6 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.chipTouchable,
            {
              backgroundColor: isSelected ? '#0b1f33' : '#1a1e23',
              borderColor: isSelected ? '#00CFFF' : '#2e3540',
              borderWidth: 1.5,
            },
          ]}
        >
          <LinearGradient
            colors={['transparent', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.chipInnerGradient}
          >
            <Text style={styles.emoji}>{sport.emoji}</Text>
            <Text
              style={[
                styles.chipText,
                { color: isSelected ? '#FFFFFF' : '#cfd6de' },
              ]}
              numberOfLines={1}
            >
              {sport.name}
            </Text>
            {isSelected && (
              <Icon name="checkmark-circle" size={20} color="#00CFFF" />
            )}
          </LinearGradient>
        </View>
      </Animated.View>
    );
  };

  const handleSignup = async () => {
    // Validate step 2
    if (loading) return; // Prevent multiple calls
    console.log('Signup button clicked');
    console.log('Form data:', formData);

    const step2Validation = validate(step2Schema, formData);
    if (!step2Validation.isValid) {
      console.log('Step 2 validation failed:', step2Validation.errors);
      setErrors(step2Validation.errors);

      // Show validation errors in Toast
      const errorMessages = Object.values(step2Validation.errors).filter(
        Boolean,
      );
      if (errorMessages.length > 0) {
        Toast.show({
          type: 'error',
          text1: 'Validation Error',
          text2: errorMessages[0] || 'Please check your input',
          position: 'top',
        });
      }
      return;
    }

    // Combine step 1 and step 2 data
    const completeFormData = {
      ...step1Data,
      ...formData,
    };

    console.log('Complete form data before processing:', {
      step1Data: step1Data,
      formData: formData,
      completeFormData: completeFormData,
    });

    // Remove countryCode before validation (it's not part of the API schema)
    const { countryCode, ...dataForValidation } = completeFormData;

    // Add phoneNumber with country code for validation
    dataForValidation.phoneNumber = `+${step1Data.countryCode.callingCode}${step1Data.phoneNumber}`;

    console.log('Data for validation:', {
      ...dataForValidation,
      country: dataForValidation.country,
      state: dataForValidation.state,
      city: dataForValidation.city,
    });

    // Validate complete form
    const validation = validate(signupSchema, dataForValidation);
    if (!validation.isValid) {
      console.log('Complete form validation failed:', validation.errors);
      setErrors(validation.errors);

      // Show validation errors in Toast
      const errorMessages = Object.values(validation.errors).filter(Boolean);
      if (errorMessages.length > 0) {
        Toast.show({
          type: 'error',
          text1: 'Validation Error',
          text2: errorMessages[0] || 'Please check your input',
          position: 'top',
        });
      }
      return;
    }

    console.log('All validations passed, calling API...');
    setErrors({});
    setLoading(true);

    try {
      // Prepare signup data - remove countryCode completely
      const signupData = {
        ...dataForValidation,
      };
      // countryCode is already removed above

      // Ensure location data is included from formData (these should already be in formData from useEffect)
      signupData.country = signupData.country || formData.country;
      signupData.state = signupData.state || formData.state;
      signupData.city = signupData.city || formData.city;

      console.log('Signup data before validation check:', {
        country: signupData.country,
        state: signupData.state,
        city: signupData.city,
        formData: formData,
      });

      if (!signupData.country || !signupData.state || !signupData.city) {
        Toast.show({
          type: 'error',
          text1: 'Missing Information',
          text2: 'Please select your country, state, and city',
          position: 'top',
        });
        setLoading(false);
        return;
      }

      console.log(
        'Signup data being sent:',
        JSON.stringify(signupData, null, 2),
      );
      const result = await authService.signup(signupData);
      console.log('Signup result:', result);

      if (result.success) {
        Toast.show({
          type: 'success',
          text1: 'Account Created!',
          text2: 'Please verify your email with the OTP code.',
          position: 'top',
        });
        navigation.navigate('OTPVerification', {
          email: step1Data.email,
        });
      } else {
        console.log('Signup failed:', result.message, result.errors);
        Toast.show({
          type: 'error',
          text1: 'Signup Failed',
          text2: result.message || 'Please try again.',
          position: 'top',
        });
      }
    } catch (error) {
      console.error('Signup error:', error);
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
    if (loading) return; // Prevent double press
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

  if (!step1Data) {
    return null;
  }

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              disabled={loading}
            >
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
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
            <Text style={styles.title}>Complete Your Profile</Text>
            <Text style={styles.subtitle}>Step 2 of 2: Profile Details</Text>
          </View>

          <View style={styles.formContainer}>
            {/* Location Selection */}
            <View style={styles.section}>
              {console.log(
                'Render Country Dropdown - Countries:',
                Array.isArray(countries)
                  ? `${countries.length} items`
                  : typeof countries,
                'Loading:',
                loadingCountries,
              )}
              <SearchableDropdown
                label="Country"
                data={Array.isArray(countries) ? countries : []}
                onSelect={item => {
                  console.log('Country selected:', item);
                  setSelectedCountry(item);
                  setSelectedState(null);
                  setSelectedCity(null);
                }}
                selectedItem={selectedCountry}
                placeholder="Select your country"
                searchPlaceholder="Search countries..."
                loading={loadingCountries}
                displayKey="name"
                valueKey="code"
                emptyText={
                  loadingCountries
                    ? 'Loading countries...'
                    : 'No countries available'
                }
              />
            </View>

            {selectedCountry && (
              <View style={styles.section}>
                {console.log(
                  'Render State Dropdown - States:',
                  Array.isArray(states)
                    ? `${states.length} items`
                    : typeof states,
                  'Loading:',
                  loadingStates,
                  'Country:',
                  selectedCountry.name,
                )}
                <SearchableDropdown
                  label="State/Province"
                  data={Array.isArray(states) ? states : []}
                  onSelect={item => {
                    console.log('State selected:', item);
                    setSelectedState(item);
                    setSelectedCity(null);
                  }}
                  selectedItem={selectedState}
                  placeholder="Select your state/province"
                  searchPlaceholder="Search states..."
                  loading={loadingStates}
                  displayKey="name"
                  valueKey="code"
                  emptyText={
                    loadingStates ? 'Loading states...' : 'No states available'
                  }
                />
              </View>
            )}

            {selectedCountry && selectedState && (
              <View style={styles.section}>
                {console.log(
                  'Render City Dropdown - Cities:',
                  Array.isArray(cities)
                    ? `${cities.length} items`
                    : typeof cities,
                  'Loading:',
                  loadingCities,
                  'State:',
                  selectedState.name,
                )}
                <SearchableDropdown
                  label="City"
                  data={Array.isArray(cities) ? cities : []}
                  onSelect={item => {
                    console.log('City selected:', item);
                    setSelectedCity(item);
                  }}
                  selectedItem={selectedCity}
                  placeholder="Select your city"
                  searchPlaceholder="Search cities..."
                  loading={loadingCities}
                  displayKey="name"
                  valueKey="name"
                  emptyText={
                    loadingCities ? 'Loading cities...' : 'No cities available'
                  }
                />
              </View>
            )}

            <Dropdown
              label="Role"
              options={roles}
              value={formData.role}
              onSelect={value => handleInputChange('role', value)}
              placeholder="Select your role"
              error={errors.role}
              disabled={loading}
            />

            <Dropdown
              label="Gender"
              options={genders}
              value={formData.gender}
              onSelect={value => handleInputChange('gender', value)}
              placeholder="Select gender"
              error={errors.gender}
              disabled={loading}
            />

            <View style={styles.sportsContainer}>
              <Text style={styles.sportsLabel}>
                Favorite Sports
                <Text style={styles.sportsSubLabel}>
                  {' '}
                  (Selected from previous step)
                </Text>
              </Text>
              <View style={styles.chipsContainer}>
                {sports
                  .filter(sport => selectedSports.includes(sport.id))
                  .map(sport => (
                    <SportChip
                      key={sport.id}
                      sport={sport}
                      isSelected={selectedSports.includes(sport.id)}
                      disabled={true}
                    />
                  ))}
              </View>
            </View>

            <Animated.View
              style={{ transform: [{ scale: buttonScale }], marginBottom: 24 }}
            >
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
                        Signing you up...
                      </Text>
                    </View>
                  ) : (
                    'Sign Up'
                  )
                }
                onPress={handleButtonPress}
                disabled={loading}
                colors={['#4F9DED', '#00CFFF']}
                style={styles.signupButton}
              />
            </Animated.View>
          </View>
        </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'flex-start',
    marginBottom: 30,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    padding: 8,
    zIndex: 1,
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
  section: {
    marginBottom: 20,
  },
  sportsContainer: {
    marginBottom: 24,
  },
  sportsLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  sportsSubLabel: {
    fontSize: 14,
    fontWeight: '400',
    color: '#9cabba',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  chip: {
    width: (SCREEN_WIDTH - 60) / 2,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  chipTouchable: {
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  chipInnerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  emoji: {
    fontSize: 22,
    marginRight: 10,
  },
  chipText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
  },
  signupButton: {
    width: '100%',
    marginBottom: 24,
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
  progressIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    width: '100%',
    marginTop: 8,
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

export default RegisterScreen2;
