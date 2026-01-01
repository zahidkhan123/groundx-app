// path: Playlio/src/screens/main/GroundsListScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { groundsAPI, Ground } from '../../api/grounds';
import Toast from 'react-native-toast-message';
import { SearchHeader } from '../../components/home/SearchHeader';
import { FilterChips } from '../../components/home/FilterChips';
import { PromoBanner } from '../../components/home/PromoBanner';
import { EnhancedGroundCard } from '../../components/home/EnhancedGroundCard';
import { getAppConfig, AppConfig } from '../../services/appConfig';
import { favoritesAPI } from '../../api/favorites';
import { favoritesEvents } from '../../utils/favoritesEvents';

interface GroundsListScreenProps {
  navigation: any;
  route?: any;
}


const FILTER_CHIPS = [
  { label: 'All', value: '' },
  { label: 'Cricket', value: 'cricket' },
  { label: 'Football', value: 'football' },
  { label: 'Futsal', value: 'futsal' },
  { label: 'Badminton', value: 'badminton' },
  { label: 'Tennis', value: 'tennis' },
];

export default function GroundsListScreen({ navigation, route }: GroundsListScreenProps) {
  const [grounds, setGrounds] = useState<Ground[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSport, setSelectedSport] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [dropdownStates, setDropdownStates] = useState<{ [key: string]: boolean }>({});
  const [sportsOptions, setSportsOptions] = useState<Array<{ id: string; label: string }>>([]);
  const [citiesOptions, setCitiesOptions] = useState<Array<{ id: string; label: string }>>([]);
  // Track favorites per ground
  const [favoritesMap, setFavoritesMap] = useState<Map<string, boolean>>(new Map());
  
  // Check if we're filtering by featured
  const isFeaturedFilter = route?.params?.featured === true;

  useEffect(() => {
    loadAppConfig();
    // Load initial favorites state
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

  useEffect(() => {
    loadGrounds();
  }, [selectedSport, searchQuery, selectedCity, minPrice, maxPrice]);

  const loadAppConfig = async () => {
    try {
      console.log('Loading app config...');
      const config = await getAppConfig();
      console.log('App config loaded:', config);
      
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

  const loadGrounds = async () => {
    try {
      setLoading(true);
      const filters: any = {
        city: selectedCity || undefined,
        sportType: selectedSport || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        search: searchQuery.trim() || undefined,
        page: 1,
        limit: 20,
      };
      
      // Add featured filter if navigating from featured grounds
      if (isFeaturedFilter) {
        filters.featured = true;
      }
      
      const response = await groundsAPI.getGrounds(filters);
      if (response.success) {
        setGrounds(response.data.grounds || []);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to load grounds',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to load grounds',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadGrounds();
  };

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
    setSelectedSport('');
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

  const renderGroundCard = ({ item, index }: { item: Ground; index: number }) => {
    return (
      <View style={[styles.cardWrapper, (index + 1) % 2 === 0 && styles.cardWrapperLast]}>
        <EnhancedGroundCard
          ground={item}
          onPress={() => navigation.navigate('GroundDetail', { groundId: item._id })}
          onFavoritePress={handleFavoritePress}
          isFavorite={favoritesMap.get(item._id) || false}
          showAvailability={true}
        />
      </View>
    );
  };

  const renderHeader = () => (
    <View>
      <SearchHeader
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onFilterPress={() => setShowFilterSheet(true)}
      />
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {isFeaturedFilter ? 'Featured Grounds' : 'Nearby Grounds'}
        </Text>
        <TouchableOpacity onPress={() => {
          Toast.show({
            type: 'info',
            text1: 'See All',
            text2: 'View all grounds',
          });
        }}>
          {/* <Text style={styles.seeAllText}>See All →</Text> */}
        </TouchableOpacity>
      </View>
    </View>
  );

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
              {renderDropdown('Sport', sportsOptions, selectedSport || null, (value) => setSelectedSport(value || ''))}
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
          {(selectedCity || minPrice || maxPrice || selectedSport) && (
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

  if (loading && grounds.length === 0) {
    return (
      <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      {/* <SafeAreaView style={styles.safeArea} edges={['top']}> */}
        <FlatList
          data={grounds}
          renderItem={renderGroundCard}
          keyExtractor={(item) => item._id}
          numColumns={2}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.row}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00FFA3" />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="football-outline" size={64} color="#666" />
              <Text style={styles.emptyText}>No grounds found</Text>
            </View>
          }
        />
        {renderFilterSheet()}
      {/* </SafeAreaView> */}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // paddingTop: 3,
  },
  // safeArea: {
  //   flex: 1,
  // },
  listContent: {
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  cardWrapper: {
    width: (Dimensions.get('window').width - 48) / 2,
  },
  cardWrapperLast: {
    marginRight: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00FFA3',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 16,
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

