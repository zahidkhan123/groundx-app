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
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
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
  const [showSearchFilters, setShowSearchFilters] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationPermissionGranted, setLocationPermissionGranted] = useState(false);
  const [nearbyGrounds, setNearbyGrounds] = useState<GroundWithDistance[]>([]);
  const [allGrounds, setAllGrounds] = useState<GroundWithDistance[]>([]);
  const [loadingNearby, setLoadingNearby] = useState(false);
  const [loadingAll, setLoadingAll] = useState(false);
  const scrollY = useRef(0);
  const lastScrollY = useRef(0);

  useEffect(() => {
    requestLocationPermission();
    setIsVisible(true);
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
  }, [location, selectedSport, searchQuery]);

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
      });

      if (response.success && response.data) {
        // Filter by search query if provided
        let filteredData = response.data;
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          filteredData = response.data.filter((ground) => {
            return (
              ground.name.toLowerCase().includes(query) ||
              ground.location.city.toLowerCase().includes(query) ||
              ground.location.address.toLowerCase().includes(query) ||
              ground.sportType.toLowerCase().includes(query) ||
              (ground.description && ground.description.toLowerCase().includes(query))
            );
          });
        }
        setNearbyGrounds(filteredData);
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
        limit: 50, // Load more to allow client-side filtering
        sort: 'recommended',
        sport: selectedSport !== 'all' ? selectedSport : undefined,
        lat: location?.lat,
        lng: location?.lng,
      });

      if (response.success && response.data) {
        // Filter by search query if provided
        let filteredData = response.data;
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          filteredData = response.data.filter((ground) => {
            return (
              ground.name.toLowerCase().includes(query) ||
              ground.location.city.toLowerCase().includes(query) ||
              ground.location.address.toLowerCase().includes(query) ||
              ground.sportType.toLowerCase().includes(query) ||
              (ground.description && ground.description.toLowerCase().includes(query))
            );
          });
        }
        setAllGrounds(filteredData);
      }
    } catch (error) {
      console.error('Error loading all grounds:', error);
    } finally {
      setLoadingAll(false);
    }
  };

  const handleSearchPress = () => {
    // Navigate to search screen or show search modal
    // For now, we'll just show a toast
    Toast.show({
      type: 'info',
      text1: 'Search',
      text2: 'Type in the search bar to filter grounds',
    });
  };

  const handleFilterPress = () => {
    setShowSearchFilters(!showSearchFilters);
  };

  const handleFilterChipSelect = (value: string) => {
    setSelectedSport(value);
  };

  const handleFavoritePress = (groundId: string) => {
    // TODO: Implement favorite functionality
    Toast.show({
      type: 'info',
      text1: 'Favorite',
      text2: 'Favorite functionality coming soon',
    });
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
        onSearchPress={handleSearchPress}
        onFilterPress={handleFilterPress}
        placeholder="Search grounds, sports, locations"
      />

      {/* Hero Slider */}
      <HeroSlider />

      {/* Filter Chips */}
      {showSearchFilters && (
        <FilterChips
         chips={FILTER_CHIPS}
         selectedValue={selectedSport}
         onSelect={setSelectedSport}
       />
      )}

      {/* Quick Filters (Icon-based) */}
      <View style={styles.filtersContainer}>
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
      </View>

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
            <Text style={styles.emptyText}>We are onboarding new grounds, please check back later</Text>
          </View>
        ) : (
          <View style={styles.groundsGrid}>
            {groundsToShow.map((ground) => (
              <EnhancedGroundCard
                key={ground._id}
                ground={ground}
                onPress={() => handleGroundPress(ground)}
                onFavoritePress={handleFavoritePress}
                isFavorite={false}
                showAvailability={true}
              />
            ))}
          </View>
        )}
      </View>
      </ScrollView>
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
  },
  emptyText: {
    fontSize: 16,
    color: '#CCCCCC',
  },
  groundsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
});

