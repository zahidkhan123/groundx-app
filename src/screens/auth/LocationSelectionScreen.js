import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import GradientButton from '../../components/GradientButton';
import SearchableDropdown from '../../components/SearchableDropdown';
import { locationService } from '../../services/locationService';

const LocationSelectionScreen = () => {
  const navigation = useNavigation();
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  useEffect(() => {
    loadCountries();
  }, []);

  useEffect(() => {
    if (selectedCountry) {
      loadStates(selectedCountry.code);
    } else {
      setStates([]);
      setCities([]);
      setSelectedState(null);
      setSelectedCity(null);
    }
  }, [selectedCountry]);

  useEffect(() => {
    if (selectedCountry && selectedState) {
      loadCities(selectedCountry.code, selectedState.code);
    } else {
      setCities([]);
      setSelectedCity(null);
    }
  }, [selectedCountry, selectedState]);

  const loadCountries = async () => {
    try {
      setLoading(true);
      const result = await locationService.getCountries();
      if (result.success && result.data) {
        setCountries(result.data);
      } else {
        console.error('Failed to load countries:', result.message);
      }
    } catch (error) {
      console.error('Error loading countries:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStates = async (countryCode) => {
    try {
      setLoadingStates(true);
      const result = await locationService.getStatesByCountry(countryCode);
      if (result.success && result.data) {
        setStates(result.data);
      } else {
        console.error('Failed to load states:', result.message);
      }
    } catch (error) {
      console.error('Error loading states:', error);
    } finally {
      setLoadingStates(false);
    }
  };

  const loadCities = async (countryCode, stateCode) => {
    try {
      setLoadingCities(true);
      const result = await locationService.getCitiesByState(countryCode, stateCode);
      if (result.success && result.data) {
        setCities(result.data);
      } else {
        console.error('Failed to load cities:', result.message);
      }
    } catch (error) {
      console.error('Error loading cities:', error);
    } finally {
      setLoadingCities(false);
    }
  };

  const handleContinue = async () => {
    if (!selectedCountry || !selectedState || !selectedCity) {
      return;
    }

    try {
      // Save location to AsyncStorage
      await AsyncStorage.setItem('locationSelected', 'true');
      await AsyncStorage.setItem(
        'userLocation',
        JSON.stringify({
          country: selectedCountry.name,
          countryCode: selectedCountry.code,
          state: selectedState.name,
          stateCode: selectedState.code,
          city: selectedCity.name,
        })
      );
      navigation.replace('InterestSelection');
    } catch (error) {
      console.error('Error saving location:', error);
    }
  };

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.progressIndicator}>
              <View style={styles.progressStep}>
                <View style={styles.progressStepActive} />
                <Text style={styles.progressStepText}>Location</Text>
              </View>
              <View style={styles.progressLine} />
              <View style={styles.progressStep}>
                <View style={styles.progressStepInactive} />
                <Text style={styles.progressStepTextInactive}>Interests</Text>
              </View>
              <View style={styles.progressLine} />
              <View style={styles.progressStep}>
                <View style={styles.progressStepInactive} />
                <Text style={styles.progressStepTextInactive}>Sign Up</Text>
              </View>
            </View>
            <Text style={styles.title}>Where are you located?</Text>
            <Text style={styles.subtitle}>
              Help us show you sports and activities near you
            </Text>
          </View>

          {/* Country Selection */}
          <View style={styles.section}>
            <SearchableDropdown
              label="Country"
              data={countries}
              onSelect={setSelectedCountry}
              selectedItem={selectedCountry}
              placeholder="Select your country"
              searchPlaceholder="Search countries..."
              loading={loading}
              displayKey="name"
              valueKey="code"
              emptyText="No countries available"
            />
          </View>

          {/* State Selection */}
          {selectedCountry && (
            <View style={styles.section}>
              <SearchableDropdown
                label="State/Province"
                data={states}
                onSelect={setSelectedState}
                selectedItem={selectedState}
                placeholder="Select your state/province"
                searchPlaceholder="Search states..."
                loading={loadingStates}
                displayKey="name"
                valueKey="code"
                emptyText="No states available"
              />
            </View>
          )}

          {/* City Selection */}
          {selectedCountry && selectedState && (
            <View style={styles.section}>
              <SearchableDropdown
                label="City"
                data={cities}
                onSelect={setSelectedCity}
                selectedItem={selectedCity}
                placeholder="Select your city"
                searchPlaceholder="Search cities..."
                loading={loadingCities}
                displayKey="name"
                valueKey="name"
                emptyText="No cities available"
              />
            </View>
          )}
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={styles.buttonContainer}>
          <GradientButton
            title="Continue"
            onPress={handleContinue}
            disabled={!selectedCountry || !selectedState || !selectedCity}
            colors={
              selectedCountry && selectedState && selectedCity
                ? ['#4F9DED', '#00CFFF']
                : ['#3b4754', '#2a2d34']
            }
            style={styles.gradientButton}
          />
        </SafeAreaView>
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
  scrollContent: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  header: {
    marginBottom: 40,
    alignItems: 'flex-start',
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
  progressStepTextInactive: {
    fontSize: 10,
    color: '#9cabba',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
    lineHeight: 40,
  },
  subtitle: {
    fontSize: 16,
    color: '#9cabba',
    lineHeight: 24,
  },
  section: {
    marginBottom: 24,
  },
  buttonContainer: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
  },
  gradientButton: {
    width: '100%',
  },
});

export default LocationSelectionScreen;

