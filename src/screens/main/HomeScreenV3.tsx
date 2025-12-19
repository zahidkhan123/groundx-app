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
// import Geolocation from 'react-native-geolocation-service';
import { HeroSlider } from '../../components/home/HeroSlider';
import { QuickFilterTile } from '../../components/home/QuickFilterTile';
import { FeaturedGroundList } from '../../components/home/FeaturedGroundList';
import { SponsoredGroundList } from '../../components/home/SponsoredGroundList';
import { FeaturedBanners } from '../../components/home/FeaturedBanners';
import { EnhancedGroundCard } from '../../components/home/EnhancedGroundCard';
import { SearchHeader } from '../../components/home/SearchHeader';
import { FilterChips } from '../../components/home/FilterChips';
import { homepageAPI, GroundWithDistance } from '../../api/homepage';
import { useNavigation } from '@react-navigation/native';
import { useTabBarVisibility } from '../../context/TabBarVisibilityContext';
import Toast from 'react-native-toast-message';
import { getAppConfig, AppConfig } from '../../services/appConfig';
import { favoritesAPI } from '../../api/favorites';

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
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationPermissionGranted, setLocationPermissionGranted] = useState(false);
  const [nearbyGrounds, setNearbyGrounds] = useState<GroundWithDistance[]>([]);
  const [allGrounds, setAllGrounds] = useState<GroundWithDistance[]>([]);
  const [loadingNearby, setLoadingNearby] = useState(false);
  const [loadingAll, setLoadingAll] = useState(false);
  const scrollY = useRef(0);
  const lastScrollY = useRef(0);
  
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
    requestLocationPermission();
    setIsVisible(true);
    loadAppConfig();
    return () => {
      setIsVisible(true);
    };
  }, [setIsVisible]);

  useEffect(() => {
    if (locationPermissionGranted && location) {
      loadNearbyGrounds();
    } else {
      loadAllGrounds();
    }
  }, [location, selectedSport, searchQuery, selectedCity, minPrice, maxPrice]);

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

  const requestLocationPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'GroundlyX needs access to your location to show nearby grounds',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          getCurrentLocation();
        } else {
          // Fallback: load all grounds without location
          loadAllGrounds();
        }
      } catch (err) {
        console.warn(err);
        loadAllGrounds();
      }
    } else {
      // iOS - Geolocation is commented out, fallback to all grounds
      loadAllGrounds();
    }
  };

  const getCurrentLocation = () => {
    // Geolocation is commented out, fallback to all grounds
    loadAllGrounds();
  };

  const loadNearbyGrounds = async () => {
    if (!location) return;

    try {
      setLoadingNearby(true);
      const response = await homepageAPI.getNearbyGrounds({
        lat: location.lat,
        lng: location.lng,
        radius: 10000, // 10km
        sport: selectedSport !== 'all' ? selectedSport : undefined,
        city: selectedCity || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        search: searchQuery.trim() || undefined,
      });

      if (response.success && response.data) {
        setNearbyGrounds(response.data);
      }
    } catch (error) {
      console.error('Error loading nearby grounds:', error);
      // Fallback to all grounds
      loadAllGrounds();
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
        search: searchQuery.trim() || undefined,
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
    if (locationPermissionGranted && location) {
      await loadNearbyGrounds();
    } else {
      await loadAllGrounds();
    }
    setRefreshing(false);
  }, [location, locationPermissionGranted]);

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

  const groundsToShow = locationPermissionGranted && location
    ? nearbyGrounds
    : allGrounds;
  const isLoading = loadingNearby || loadingAll;

  // Helper: did user apply any search/filter query?
  const isQueryActive = () => {
    return (
      Boolean(searchQuery && searchQuery.trim() !== '') ||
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
        placeholder="Search grounds, sports, locations"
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

      {/* Featured Ground Banners */}
      <FeaturedBanners />

      {/* Featured Grounds */}
      <FeaturedGroundList />

      {/* Sponsored Grounds */}
      <SponsoredGroundList />

      {/* Nearby/All Grounds Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {locationPermissionGranted && location
              ? 'Nearby Grounds'
              : 'All Grounds'}
          </Text>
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
                : 'We are onboarding new grounds, please check back later'}
            </Text>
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

