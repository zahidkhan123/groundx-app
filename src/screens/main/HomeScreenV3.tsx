// path: mobile/src/screens/main/HomeScreenV3.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  PermissionsAndroid,
  Platform,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  Pressable,
  TextInput,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { HeroSlider } from '../../components/home/HeroSlider';
import { QuickFilterTile } from '../../components/home/QuickFilterTile';
import { FeaturedGroundList } from '../../components/home/FeaturedGroundList';
import { FavoriteGroundList } from '../../components/home/FavoriteGroundList';
import { SponsoredGroundList } from '../../components/home/SponsoredGroundList';
import { EnhancedGroundCard } from '../../components/home/EnhancedGroundCard';
import { SearchHeader } from '../../components/home/SearchHeader';
import { FilterChips } from '../../components/home/FilterChips';
import { homepageAPI, GroundWithDistance } from '../../api/homepage';
import { useNavigation } from '@react-navigation/native';
import { useTabBarVisibility } from '../../context/TabBarVisibilityContext';
import Toast from 'react-native-toast-message';
import { getAppConfig, AppConfig } from '../../services/appConfig';
import { favoritesAPI } from '../../api/favorites';
import { favoritesEvents } from '../../utils/favoritesEvents';

const SPORTS = [
  { label: 'All', value: 'all', icon: '🏟️' },
  { label: 'Cricket', value: 'cricket', icon: '🏏' },
  { label: 'Football', value: 'football', icon: '⚽' },
  { label: 'Hockey', value: 'hockey', icon: '🏑' },
  { label: 'Badminton', value: 'badminton', icon: '🏸' },
  { label: 'Tennis', value: 'tennis', icon: '🎾' },
];

const FILTER_CHIPS = [
  { label: 'All', value: 'all' },
  { label: 'Cricket', value: 'cricket' },
  { label: 'Football', value: 'football' },
  { label: 'Futsal', value: 'futsal' },
  { label: 'Badminton', value: 'badminton' },
  { label: 'Tennis', value: 'tennis' },
];

export const HomeScreenV3: React.FC = () => {
  const navigation = useNavigation();
  const { setIsVisible } = useTabBarVisibility() as { setIsVisible: (visible: boolean) => void };
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSport, setSelectedSport] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const searchDebounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  // Ground listing mode: 'ALL' or 'NEARBY'
  type GroundListMode = 'ALL' | 'NEARBY';
  const [groundMode, setGroundMode] = useState<GroundListMode>('ALL');
  
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationPermissionGranted, setLocationPermissionGranted] = useState(false);
  const [nearbyGrounds, setNearbyGrounds] = useState<GroundWithDistance[]>([]);
  const [allGrounds, setAllGrounds] = useState<GroundWithDistance[]>([]);
  const [loadingNearby, setLoadingNearby] = useState(false);
  const [loadingAll, setLoadingAll] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const scrollY = useRef(0);
  const lastScrollY = useRef(0);
  const locationRefreshInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  
  // Filter states
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [dropdownStates, setDropdownStates] = useState<{ [key: string]: boolean }>({});
  
  // App config states
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null);
  const [sportsOptions, setSportsOptions] = useState<Array<{ id: string; label: string }>>([]);
  const [citiesOptions, setCitiesOptions] = useState<Array<{ id: string; label: string }>>([]);

  useEffect(() => {
    setIsVisible(true);
    loadAppConfig();
    // Don't auto-request location on mount - let user tap icon
    return () => {
      setIsVisible(true);
      // Clear auto-refresh interval on unmount
      if (locationRefreshInterval.current) {
        clearInterval(locationRefreshInterval.current);
      }
      // Clear search debounce timer on unmount
      if (searchDebounceTimer.current) {
        clearTimeout(searchDebounceTimer.current);
      }
    };
  }, [setIsVisible]);

  // Debounce search query - wait 500ms after user stops typing
  useEffect(() => {
    // Clear existing timer
    if (searchDebounceTimer.current) {
      clearTimeout(searchDebounceTimer.current);
    }

    // Set new timer
    searchDebounceTimer.current = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500); // 500ms delay

    // Cleanup function
    return () => {
      if (searchDebounceTimer.current) {
        clearTimeout(searchDebounceTimer.current);
      }
    };
  }, [searchQuery]);

  useEffect(() => {
    // Load grounds based on current mode
    // Use debouncedSearchQuery instead of searchQuery to avoid API calls on every keystroke
    // Wrap in try-catch to prevent crashes from useEffect
    try {
      if (groundMode === 'NEARBY' && location) {
        // Validate location before calling loadNearbyGrounds
        if (location.lat && location.lng && 
            typeof location.lat === 'number' && typeof location.lng === 'number' &&
            !isNaN(location.lat) && !isNaN(location.lng)) {
          loadNearbyGrounds();
        } else {
          console.warn('Invalid location in useEffect, loading all grounds instead');
          loadAllGrounds();
        }
      } else {
        loadAllGrounds();
      }
    } catch (error: any) {
      console.error('Error in useEffect for loading grounds:', error);
      // Fallback to loading all grounds on error
      try {
        loadAllGrounds();
      } catch (fallbackError: any) {
        console.error('Error in fallback loadAllGrounds:', fallbackError);
      }
    }
  }, [groundMode, location, selectedSport, debouncedSearchQuery, selectedCity, minPrice, maxPrice]);

  const loadAppConfig = async () => {
    try {
      console.log('Loading app config...');
      const config = await getAppConfig();
      console.log('App config loaded:', config);
      setAppConfig(config);
      
      // Set sports options
      if (config.sports && config.sports.length > 0) {
        const sports = config.sports.map(sport => ({
          id: sport.name.toLowerCase(),
          label: sport.name,
        }));
        console.log('Sports options set:', sports.length);
        setSportsOptions(sports);
      } else {
        console.warn('No sports found in app config');
      }
      
      // Set cities options - flatten from states
      const cities: Array<{ id: string; label: string }> = [];
      if (config.states && config.states.length > 0) {
        config.states.forEach(state => {
          if (state.cities && state.cities.length > 0) {
            state.cities.forEach(city => {
              cities.push({
                id: city.name,
                label: city.name,
              });
            });
          }
        });
      }
      if (cities.length > 0) {
        console.log('Cities options set:', cities.length);
        setCitiesOptions(cities);
      } else {
        console.warn('No cities found in app config');
      }
    } catch (error) {
      console.error('Error loading app config:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load filter options',
      });
    }
  };

  /**
   * Request location permission and get current location
   * Uses @react-native-community/geolocation for both iOS and Android
   */
  const requestLocationPermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'Playlio needs access to your location to show nearby grounds',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          return true;
        } else {
          Toast.show({
            type: 'error',
            text1: 'Location Permission Denied',
            text2: 'Please enable location permission in settings to see nearby grounds',
            position: 'top',
            visibilityTime: 4000,
          });
          return false;
        }
      } else {
        // iOS - Geolocation API handles permission automatically
        return true;
      }
    } catch (err) {
      console.error('Permission error:', err);
      Toast.show({
        type: 'error',
        text1: 'Permission Error',
        text2: 'Failed to request location permission',
        position: 'top',
        visibilityTime: 3000,
      });
      return false;
    }
  };

  /**
   * Get current location using @react-native-community/geolocation
   * Works for both iOS and Android
   */
  const getCurrentLocation = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      let Geolocation: any;
      
      try {
        // Use @react-native-community/geolocation for both iOS and Android
        Geolocation = require('@react-native-community/geolocation').default;
        
        // Verify Geolocation is available and has getCurrentPosition method
        if (!Geolocation || typeof Geolocation.getCurrentPosition !== 'function') {
          console.error('Geolocation object:', Geolocation);
          throw new Error('Geolocation service is not properly initialized. getCurrentPosition method not found.');
        }
      } catch (error: any) {
        console.error('Failed to load geolocation library:', error);
        reject(new Error('Geolocation library not available. Please ensure location permissions are granted and the library is properly installed.'));
        return;
      }

      // Options for @react-native-community/geolocation (works for both iOS and Android)
      const options: any = {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 10000,
      };

      // Wrap in try-catch to prevent any unhandled exceptions
      try {
        console.log('Calling getCurrentPosition with options:', options);
        Geolocation.getCurrentPosition(
          (position: any) => {
            try {
              console.log('Location position received:', position);
              if (!position || !position.coords) {
                console.error('Invalid position object:', position);
                reject(new Error('Invalid location data received'));
                return;
              }

              const { latitude, longitude } = position.coords;
              
              // Validate coordinates
              if (typeof latitude !== 'number' || typeof longitude !== 'number' || 
                  isNaN(latitude) || isNaN(longitude)) {
                console.error('Invalid coordinates:', { latitude, longitude });
                reject(new Error('Invalid location coordinates received'));
                return;
              }
              
              console.log('Location resolved:', { lat: latitude, lng: longitude });
              
              // Mocked location check (works on both iOS and Android)
              // If mocked is true, the location might be from simulator or developer tools
              if (position.mocked !== undefined && position.mocked) {
                console.warn('Location is mocked (likely from simulator or developer tools)');
                // Still resolve with the mocked location for development/testing
                // In production, you might want to show a warning to users
              }
              
              resolve({ lat: latitude, lng: longitude });
            } catch (parseError: any) {
              console.error('Error parsing location data:', parseError);
              reject(new Error('Failed to parse location data'));
            }
          },
          (error: any) => {
            console.error('Location error callback:', error);
            let errorMessage = 'Failed to get your location';
            
            if (error.code === 1) {
              // PERMISSION_DENIED
              errorMessage = 'Location permission denied. Please enable it in settings.';
            } else if (error.code === 2) {
              // POSITION_UNAVAILABLE
              errorMessage = 'Location unavailable. Please check your GPS settings and ensure location services are enabled.';
            } else if (error.code === 3) {
              // TIMEOUT
              errorMessage = 'Location request timed out. Please try again.';
            } else if (error.message) {
              errorMessage = error.message;
            }
            
            reject(new Error(errorMessage));
          },
          options
        );
      } catch (error: any) {
        console.error('Error calling getCurrentPosition - exception caught:', error);
        // This catch block handles any synchronous errors thrown by getCurrentPosition
        reject(new Error(error.message || 'Failed to get current location. Please ensure location services are enabled.'));
      }
    });
  };

  /**
   * Handle location icon tap - request permission, get location, and switch to NEARBY mode
   */
  const handleLocationPress = async () => {
    // Wrap everything in try-catch to prevent any unhandled crashes
    try {
      setLocationLoading(true);
      setLocationError(null);
      console.log('Requesting location permission...');
      
      // Request permission first
      const hasPermission = await requestLocationPermission();
      console.log('hasPermission', hasPermission);
      
      if (!hasPermission) {
        console.log('Permission denied...');
        setLocationLoading(false);
        // Stay in ALL mode if permission denied
        setGroundMode('ALL');
        return;
      }

      // Double-check permission status on Android before proceeding
      if (Platform.OS === 'android') {
        try {
          const checkResult = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
          );
          console.log('Permission check result:', checkResult);
          if (!checkResult) {
            throw new Error('Location permission was not properly granted');
          }
        } catch (checkError: any) {
          console.error('Permission check failed:', checkError);
          setLocationLoading(false);
          setGroundMode('ALL');
          Toast.show({
            type: 'error',
            text1: 'Permission Error',
            text2: 'Location permission verification failed. Please try again.',
            position: 'top',
            visibilityTime: 4000,
          });
          return;
        }
      }

      console.log('Getting current location...');
      
      // Small delay to ensure everything is initialized (especially on Android)
      await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      
      // Get current location with timeout protection
      const locationPromise = getCurrentLocation();
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => {
          reject(new Error('Location request timed out after 25 seconds'));
        }, 25000);
      });

      const currentLocation = await Promise.race([locationPromise, timeoutPromise]) as { lat: number; lng: number };
      console.log('currentLocation', currentLocation);
      
      if (!currentLocation || typeof currentLocation.lat !== 'number' || typeof currentLocation.lng !== 'number') {
        throw new Error('Invalid location data received');
      }
      
      // Validate location coordinates are within valid range
      if (currentLocation.lat < -90 || currentLocation.lat > 90 || 
          currentLocation.lng < -180 || currentLocation.lng > 180) {
        throw new Error('Invalid location coordinates: out of valid range');
      }
      
      console.log('Setting location state and switching to NEARBY mode...');
      
      // Update all location-related state together
      // React will batch these updates automatically
      try {
        setLocationError(null); // Clear any previous errors first
        setLocation(currentLocation);
        setLocationPermissionGranted(true);
      } catch (stateError: any) {
        console.error('Error setting location state:', stateError);
        throw new Error('Failed to update location state');
      }

      // Set up auto-refresh every 5 minutes if location is available
      try {
        setupLocationAutoRefresh();
      } catch (refreshError: any) {
        console.error('Error setting up auto-refresh:', refreshError);
        // Non-critical, continue anyway
      }

      // Switch to NEARBY mode - this will trigger loadNearbyGrounds via useEffect
      // Use a small delay on Android to ensure location state is fully set
      if (Platform.OS === 'android') {
        // On Android, delay mode switch slightly to ensure state is stable
        setTimeout(() => {
          try {
            console.log('Switching to NEARBY mode on Android');
            setGroundMode('NEARBY');
          } catch (modeError: any) {
            console.error('Error switching to NEARBY mode:', modeError);
            // Try again without delay as fallback
            setGroundMode('NEARBY');
          }
        }, 50) as any;
      } else {
        // On iOS, switch immediately
        setGroundMode('NEARBY');
      }

      // Show success toast
      try {
        Toast.show({
          type: 'success',
          text1: 'Location Found',
          text2: 'Showing nearby grounds',
          position: 'top',
          visibilityTime: 2000,
        });
      } catch (toastError: any) {
        console.error('Error showing toast:', toastError);
        // Non-critical, continue anyway
      }
    } catch (error: any) {
      console.error('Location fetch error:', error);
      const errorMessage = error?.message || error?.toString() || 'Failed to get location';
      setLocationError(errorMessage);
      
      Toast.show({
        type: 'error',
        text1: 'Location Error',
        text2: errorMessage || 'Failed to get your location. Please try again.',
        position: 'top',
        visibilityTime: 4000,
      });

      // Stay in ALL mode on error
      setGroundMode('ALL');
      if (!location) {
        loadAllGrounds();
      }
    } finally {
      setLocationLoading(false);
    }
  };

  /**
   * Handle reset/clear - switch back to ALL mode
   */
  const handleResetToAllGrounds = () => {
    // Clear location state
    setLocation(null);
    setLocationPermissionGranted(false);
    setLocationError(null);
    
    // Clear auto-refresh interval
    if (locationRefreshInterval.current) {
      clearInterval(locationRefreshInterval.current);
      locationRefreshInterval.current = null;
    }
    
    // Switch back to ALL mode
    setGroundMode('ALL');
    
    // Clear search query and filters
    setSearchQuery('');
    setSelectedSport('all');
    setSelectedCity(null);
    setMinPrice('');
    setMaxPrice('');
    
    // Load all grounds
    loadAllGrounds();
    
    Toast.show({
      type: 'info',
      text1: 'Showing All Grounds',
      text2: 'Location filter cleared',
      position: 'top',
      visibilityTime: 2000,
    });
  };

  /**
   * Set up auto-refresh for nearby grounds every 5 minutes
   */
  const setupLocationAutoRefresh = () => {
    // Clear existing interval
    if (locationRefreshInterval.current) {
      clearInterval(locationRefreshInterval.current);
    }

    // Set up new interval (5 minutes = 300000ms)
    locationRefreshInterval.current = setInterval(() => {
      if (location && locationPermissionGranted) {
        loadNearbyGrounds();
      }
    }, 300000); // 5 minutes
  };

  const loadNearbyGrounds = async () => {
    // Defensive check - ensure location is valid
    if (!location) {
      console.warn('loadNearbyGrounds called without location');
      // If no location, switch back to ALL mode
      setGroundMode('ALL');
      return;
    }

    // Validate location coordinates
    if (typeof location.lat !== 'number' || typeof location.lng !== 'number' ||
        isNaN(location.lat) || isNaN(location.lng) ||
        location.lat < -90 || location.lat > 90 ||
        location.lng < -180 || location.lng > 180) {
      console.error('Invalid location coordinates in loadNearbyGrounds:', location);
      setLocationError('Invalid location coordinates');
      setGroundMode('ALL');
      return;
    }

    try {
      setLoadingNearby(true);
      setLocationError(null);
      
      console.log('Loading nearby grounds with location:', { lat: location.lat, lng: location.lng });
      
      const response = await homepageAPI.getNearbyGrounds({
        lat: location.lat,
        lng: location.lng,
        radius: 10000, // 10km
        sport: selectedSport !== 'all' ? selectedSport : undefined,
        city: selectedCity || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        search: debouncedSearchQuery.trim() || undefined,
      });

      // Handle response - check for success and data
      if (response && response.success !== false && response.data) {
        // Sort by distance if available
        const sortedGrounds = Array.isArray(response.data) 
          ? [...response.data].sort((a, b) => {
              const distA = a.distanceKilometers || a.distanceMeters || Infinity;
              const distB = b.distanceKilometers || b.distanceMeters || Infinity;
              return distA - distB;
            })
          : [];
        setNearbyGrounds(sortedGrounds);
      } else {
        // API returned unsuccessful response or empty data
        console.warn('Nearby grounds API returned unsuccessful response:', response);
        
        // Check for rate limit error in response
        if (response?.code === "RATE_LIMIT_EXCEEDED" || response?.message?.includes("Too many requests")) {
          // Rate limit error - alert should already be shown by interceptor, but ensure it's handled
          setLocationError(response.message || "Too many requests. Please try again later.");
          setNearbyGrounds([]);
          return;
        }
        
        // Set empty array - this is okay, just means no results found
        setNearbyGrounds([]);
        
        // Only show error toast if response indicates an actual error (not just empty results)
        // Empty results are handled by the empty state UI
      }
    } catch (error: any) {
      console.error('Error loading nearby grounds:', error);
      
      // Extract error message
      const errorMessage = error?.userMessage || error?.message || 'Failed to load nearby grounds. Please try again.';
      
      // Set error state
      setLocationError(errorMessage);
      
      // Show toast
      Toast.show({
        type: 'error',
        text1: 'Error Loading Grounds',
        text2: errorMessage,
        position: 'top',
        visibilityTime: 4000,
      });
      
      // Don't clear existing grounds if we have them - keep showing them
      // Only clear if we have no grounds at all
      if (nearbyGrounds.length === 0) {
        // If no existing grounds and error, optionally switch to ALL mode
        // But let's keep NEARBY mode and show empty state with "View All" button
        setNearbyGrounds([]);
      }
    } finally {
      setLoadingNearby(false);
    }
  };

  const loadAllGrounds = async () => {
    try {
      setLoadingAll(true);
      const response = await homepageAPI.getAllGrounds({
        page: 1,
        limit: 50,
        sort: 'recommended',
        sport: selectedSport !== 'all' ? selectedSport : undefined,
        city: selectedCity || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        search: debouncedSearchQuery.trim() || undefined,
        lat: location?.lat,
        lng: location?.lng,
      });

      if (response.success && response.data) {
        setAllGrounds(response.data);
      }
    } catch (error) {
      console.error('Error loading all grounds:', error);
    } finally {
      setLoadingAll(false);
    }
  };

//   const handleSearchPress = () => {
//     // Navigate to search screen or show search modal
//     // For now, we'll just show a toast
//     Toast.show({
//       type: 'info',
//       text1: 'Search',
//       text2: 'Type in the search bar to filter grounds',
//     });
//   };

  const handleFilterPress = () => {
    setShowFilterSheet(true);
  };

  const handleFilterChipSelect = (value: string) => {
    setSelectedSport(value);
  };

  const renderFilterSheet = () => (
    <Modal
      visible={showFilterSheet}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowFilterSheet(false)}
    >
      <Pressable
        style={styles.filterSheetOverlay}
        onPress={() => setShowFilterSheet(false)}
      >
        <View style={styles.filterSheetBackdrop} />
      </Pressable>
      <View style={styles.filterSheetContent}>
        <View style={styles.filterSheetHeader}>
          <Text style={styles.filterSheetTitle}>Filters</Text>
          <TouchableOpacity
            onPress={() => setShowFilterSheet(false)}
            style={styles.filterSheetCloseButton}
          >
            <Icon name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.filterSheetBody} showsVerticalScrollIndicator={false}>
          {/* Sports Filter */}
          {sportsOptions.length > 0 && (
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Sport Type</Text>
              {renderDropdown('Sport', sportsOptions, selectedSport !== 'all' ? selectedSport : null, (value) => setSelectedSport(value || 'all'))}
            </View>
          )}

          {/* City Filter */}
          {citiesOptions.length > 0 && (
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>City</Text>
              {renderDropdown('City', citiesOptions, selectedCity, setSelectedCity)}
            </View>
          )}

          {/* Price Range */}
          <View style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Price Range</Text>
            <View style={styles.priceContainer}>
              <TextInput
                style={styles.priceInput}
                placeholder="Min Price"
                placeholderTextColor="#999"
                value={minPrice}
                onChangeText={setMinPrice}
                keyboardType="numeric"
              />
              <Text style={styles.priceSeparator}>-</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="Max Price"
                placeholderTextColor="#999"
                value={maxPrice}
                onChangeText={setMaxPrice}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Clear Filters Button */}
          {(selectedCity || minPrice || maxPrice || selectedSport !== 'all') && (
            <TouchableOpacity onPress={clearFilters} style={styles.clearFiltersButton}>
              <Icon name="close-circle" size={20} color="#00FFA3" />
              <Text style={styles.clearFiltersText}>Clear All Filters</Text>
            </TouchableOpacity>
          )}

          {sportsOptions.length === 0 && citiesOptions.length === 0 && (
            <View style={styles.loadingFiltersContainer}>
              <ActivityIndicator size="small" color="#00FFA3" />
              <Text style={styles.loadingFiltersText}>Loading filter options...</Text>
            </View>
          )}
        </ScrollView>

        {/* Apply Button */}
        <View style={styles.filterSheetFooter}>
          <TouchableOpacity
            style={styles.applyButton}
            onPress={() => setShowFilterSheet(false)}
          >
            <Text style={styles.applyButtonText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const toggleDropdown = useCallback((label: string) => {
    setDropdownStates(prev => ({
      ...prev,
      [label]: !prev[label],
    }));
  }, []);

  const clearFilters = () => {
    setSelectedCity(null);
    setMinPrice('');
    setMaxPrice('');
    setSelectedSport('all');
    setSearchQuery('');
  };

  const renderDropdown = useCallback(
    (label: string, items: Array<{ id: string; label: string }>, selectedValue: string | null, onChange: (value: string | null) => void) => {
      const isOpen = dropdownStates[label] || false;
      const selectedItem = items.find(item => item.id === selectedValue);
      const displayText = selectedItem ? selectedItem.label : label;

      return (
        <View style={styles.dropdownContainer}>
          <TouchableOpacity
            style={[
              styles.dropdownButton,
              selectedValue && styles.dropdownButtonSelected,
            ]}
            onPress={() => toggleDropdown(label)}
            activeOpacity={0.7}
          >
            <View style={styles.dropdownButtonContent}>
              <Text
                style={[
                  styles.dropdownText,
                  selectedValue
                    ? styles.dropdownTextSelected
                    : styles.dropdownTextDefault,
                ]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {displayText}
              </Text>
              <View style={styles.dropdownIconContainer}>
                <Icon
                  name={isOpen ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={selectedValue ? '#00FFA3' : '#999'}
                />
              </View>
            </View>
          </TouchableOpacity>

          <Modal
            visible={isOpen}
            transparent={true}
            animationType="slide"
            onRequestClose={() => toggleDropdown(label)}
          >
            <Pressable
              style={styles.modalOverlay}
              onPress={() => toggleDropdown(label)}
            >
              <View style={styles.modalBackdrop} />
            </Pressable>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select {label}</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => toggleDropdown(label)}
                >
                  <Icon name="close" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.optionsList}>
                <Pressable
                  style={[
                    styles.optionItem,
                    !selectedValue && styles.optionItemSelected,
                  ]}
                  onPress={() => {
                    onChange(null);
                    toggleDropdown(label);
                  }}
                >
                  <Text
                    style={[
                      styles.optionItemText,
                      !selectedValue && styles.optionItemTextSelected,
                    ]}
                  >
                    All {label}
                  </Text>
                  {!selectedValue && (
                    <Icon name="checkmark" size={20} color="#00FFA3" />
                  )}
                </Pressable>
                {items.map(item => {
                  const isSelected = selectedValue === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      style={[
                        styles.optionItem,
                        isSelected && styles.optionItemSelected,
                      ]}
                      onPress={() => {
                        onChange(item.id);
                        toggleDropdown(label);
                      }}
                    >
                      <Text
                        style={[
                          styles.optionItemText,
                          isSelected && styles.optionItemTextSelected,
                        ]}
                      >
                        {item.label}
                      </Text>
                      {isSelected && (
                        <Icon name="checkmark" size={20} color="#00FFA3" />
                      )}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </Modal>
        </View>
      );
    },
    [dropdownStates, toggleDropdown],
  );

  // Track favorites per ground
  const [favoritesMap, setFavoritesMap] = useState<Map<string, boolean>>(new Map());

  // Load initial favorites state
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const response = await favoritesAPI.getFavorites(1, 1000);
        if (response.success && response.data) {
          const map = new Map<string, boolean>();
          response.data.forEach((fav: any) => {
            if (fav.ground?._id) {
              map.set(fav.ground._id, true);
            }
          });
          setFavoritesMap(map);
        }
      } catch (error) {
        // Silently fail - favorites will be loaded on demand
      }
    };
    loadFavorites();
  }, []);

  const handleFavoritePress = async (groundId: string) => {
    const currentState = favoritesMap.get(groundId) || false;
    const newState = !currentState;
    
    // Optimistic update
    setFavoritesMap((prev) => {
      const newMap = new Map(prev);
      newMap.set(groundId, newState);
      return newMap;
    });

    try {
      if (newState) {
        await favoritesAPI.addFavorite(groundId);
      } else {
        await favoritesAPI.removeFavorite(groundId);
      }
      
      // Emit event for favorites change
      favoritesEvents.emitChanged(groundId, newState);
    } catch (error: any) {
      // Revert on error
      setFavoritesMap((prev) => {
        const newMap = new Map(prev);
        newMap.set(groundId, currentState);
        return newMap;
      });
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.userMessage || 'Failed to update favorite',
      });
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (groundMode === 'NEARBY' && location) {
      await loadNearbyGrounds();
    } else {
      await loadAllGrounds();
    }
    setRefreshing(false);
  }, [groundMode, location]);

  const handleGroundPress = (ground: GroundWithDistance) => {
    // Track click
    homepageAPI.trackGroundClick(ground._id).catch(() => {
      // Silently fail if tracking fails
    });

    (navigation as any).navigate('GroundDetail', { groundId: ground._id });
  };

  const handleScroll = (event: any) => {
    const currentScrollY = event.nativeEvent.contentOffset.y;
    const scrollDifference = currentScrollY - lastScrollY.current;
    if (Math.abs(scrollDifference) > 10) {
      if (scrollDifference > 0) {
        // Scrolling down - hide tab bar
        setIsVisible(false);
      } else if (scrollDifference < 0) {
        // Scrolling up - show tab bar
        setIsVisible(true);
      }
    }
    lastScrollY.current = currentScrollY;
  };

  const groundsToShow = groundMode === 'NEARBY' ? nearbyGrounds : allGrounds;
  const isLoading = groundMode === 'NEARBY' ? loadingNearby : loadingAll;

  // Helper: did user apply any search/filter query?
  // Use debouncedSearchQuery for checking if query is active (to match what's actually being searched)
  const isQueryActive = () => {
    return (
      Boolean(debouncedSearchQuery && debouncedSearchQuery.trim() !== '') ||
      selectedSport !== 'all' ||
      !!selectedCity ||
      !!minPrice ||
      !!maxPrice
    );
  };

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
      {/* Search Header */}
      <SearchHeader
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        // onSearchPress={handleSearchPress}
        onFilterPress={handleFilterPress}
        onLocationPress={handleLocationPress}
        onResetPress={handleResetToAllGrounds}
        locationLoading={locationLoading}
        groundMode={groundMode}
        placeholder={
          groundMode === 'NEARBY'
            ? 'Search nearby grounds...'
            : 'Search by area, sport, or ground name'
        }
      />

      {/* Hero Slider */}
      <HeroSlider />

      {/* Quick Filters (Icon-based) */}
      {/* <View style={styles.filtersContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {SPORTS.map((sport) => (
            <QuickFilterTile
              key={sport.value}
              label={sport.label}
              icon={sport.icon}
              onPress={() => setSelectedSport(sport.value)}
              isActive={selectedSport === sport.value}
            />
          ))}
        </ScrollView>
      </View> */}

      {/* Featured Grounds (merged: admin-created banners + user-created featured grounds) */}
      <FeaturedGroundList />

      {/* Favorite Grounds */}
      <FavoriteGroundList />

      {/* Sponsored Grounds */}
      <SponsoredGroundList />

      {/* Nearby/All Grounds Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {groundMode === 'NEARBY' ? 'Nearby Grounds' : 'All Grounds'}
          </Text>
          {groundMode === 'NEARBY' && (
            <Text style={styles.nearbyLabel}>Showing grounds near you</Text>
          )}
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4ECDC4" />
          </View>
        ) : groundsToShow.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {isQueryActive()
                ? 'No contents matched your query.'
                : groundMode === 'NEARBY'
                ? 'No grounds found near your location. Try expanding your search radius or view all grounds.'
                : locationError
                ? locationError
                : 'We are onboarding new grounds, please check back later'}
            </Text>
            {groundMode === 'NEARBY' && (
              <TouchableOpacity
                style={styles.viewAllButton}
                onPress={handleResetToAllGrounds}
              >
                <Icon name="globe-outline" size={18} color="#00FFA3" />
                <Text style={styles.viewAllButtonText}>View All Grounds</Text>
              </TouchableOpacity>
            )}
            {locationError && groundMode === 'ALL' && (
              <TouchableOpacity
                style={styles.retryButton}
                onPress={handleLocationPress}
                disabled={locationLoading}
              >
                <Icon name="refresh" size={18} color="#00FFA3" />
                <Text style={styles.retryButtonText}>Retry Location</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.groundsGrid}>
            {groundsToShow.map((ground) => (
              <EnhancedGroundCard
                key={ground._id}
                ground={ground}
                onPress={() => handleGroundPress(ground)}
                onFavoritePress={handleFavoritePress}
                isFavorite={favoritesMap.get(ground._id) || false}
                showAvailability={true}
              />
            ))}
          </View>
        )}
      </View>
      </ScrollView>
      {renderFilterSheet()}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  filtersContainer: {
    marginVertical: 16,
  },
  filters: {
    paddingHorizontal: 16,
  },
  section: {
    marginVertical: 16,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center', // Ensure vertical centering
  },
  emptyText: {
    fontSize: 16,
    color: '#CCCCCC',
    textAlign: 'center', // Align text to center horizontally
    maxWidth: 300,
    marginHorizontal: 'auto',
    marginBottom: 16,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    borderWidth: 1,
    borderColor: '#00FFA3',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginTop: 8,
    gap: 8,
  },
  retryButtonText: {
    color: '#00FFA3',
    fontSize: 14,
    fontWeight: '600',
  },
  nearbyLabel: {
    fontSize: 12,
    color: '#00FFA3',
    marginTop: 4,
    fontStyle: 'italic',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 255, 163, 0.15)',
    borderWidth: 1,
    borderColor: '#00FFA3',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginTop: 16,
    gap: 8,
  },
  viewAllButtonText: {
    color: '#00FFA3',
    fontSize: 14,
    fontWeight: '600',
  },
  groundsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  filtersSection: {
    backgroundColor: 'rgba(13, 13, 58, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 255, 163, 0.2)',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  dropdownContainer: {
    width: '100%',
    marginBottom: 12,
  },
  dropdownButton: {
    borderRadius: 10,
    overflow: 'visible',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    minHeight: 38,
    width: '100%',
    backgroundColor: 'transparent',
  },
  dropdownButtonSelected: {
    borderColor: '#00FFA3',
  },
  dropdownButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    minHeight: 36,
    width: '100%',
  },
  dropdownText: {
    fontSize: 13,
    fontWeight: '400',
    flex: 1,
    marginRight: 8,
    color: '#E0E0E0',
  },
  dropdownTextDefault: {
    color: '#E0E0E0',
  },
  dropdownTextSelected: {
    color: '#00FFA3',
    fontWeight: '700',
  },
  dropdownIconContainer: {
    width: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.2)',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 255, 163, 0.2)',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    padding: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  optionsList: {
    maxHeight: 400,
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  optionItemSelected: {
    backgroundColor: 'transparent',
    borderLeftWidth: 3,
    borderLeftColor: '#00FFA3',
  },
  optionItemText: {
    fontSize: 16,
    color: '#E0E0E0',
    flex: 1,
  },
  optionItemTextSelected: {
    color: '#00FFA3',
    fontWeight: '600',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priceInput: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#FFFFFF',
    fontSize: 14,
  },
  priceSeparator: {
    color: '#FFFFFF',
    fontSize: 16,
    marginHorizontal: 4,
  },
  clearButton: {
    padding: 8,
  },
  loadingFiltersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  loadingFiltersText: {
    color: '#999',
    fontSize: 14,
  },
  filterSheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  filterSheetBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  filterSheetContent: {
    backgroundColor: '#1a1a2e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.2)',
  },
  filterSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 255, 163, 0.2)',
  },
  filterSheetTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  filterSheetCloseButton: {
    padding: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  filterSheetBody: {
    padding: 20,
    maxHeight: 500,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  clearFiltersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.3)',
    marginTop: 8,
    gap: 8,
  },
  clearFiltersText: {
    color: '#00FFA3',
    fontSize: 14,
    fontWeight: '600',
  },
  filterSheetFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 255, 163, 0.2)',
  },
  applyButton: {
    backgroundColor: '#00FFA3',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

