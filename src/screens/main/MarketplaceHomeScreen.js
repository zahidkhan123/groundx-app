import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
  Image,
  TextInput,
  ScrollView,
  Modal,
  Pressable,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import { useTabBarVisibility } from '../../context/TabBarVisibilityContext';
import MarketplaceListingCard from '../../components/MarketplaceListingCard';
import { marketplaceService } from '../../services/marketplaceService';
import Toast from 'react-native-toast-message';
import { useAuth } from '../../context/AuthContext';

const ITEM_HORIZONTAL_MARGIN = 8;
const ITEM_VERTICAL_MARGIN = 10;
const SCREEN_WIDTH = Dimensions.get('window').width;
const CONTAINER_PADDING = 16;
const NUM_COLUMNS = 2;
const CARD_WIDTH =
  (SCREEN_WIDTH -
    CONTAINER_PADDING * 2 -
    ITEM_HORIZONTAL_MARGIN * (NUM_COLUMNS - 1)) /
  NUM_COLUMNS;

const CATEGORIES = [
  { id: 'all', label: 'All Categories' },
  { id: 'Cricket', label: 'Cricket' },
  { id: 'Football', label: 'Football' },
  { id: 'Tennis', label: 'Tennis' },
  { id: 'Badminton', label: 'Badminton' },
  { id: 'Table Tennis', label: 'Table Tennis' },
  { id: 'Basketball', label: 'Basketball' },
  { id: 'Volleyball', label: 'Volleyball' },
  { id: 'Hockey', label: 'Hockey' },
  { id: 'Gym', label: 'Gym' },
  { id: 'Swimming', label: 'Swimming' },
  { id: 'Athletics', label: 'Athletics' },
  { id: 'Others', label: 'Others' },
];

const CONDITIONS = [
  { id: 'all', label: 'All Conditions' },
  { id: 'New', label: 'New' },
  { id: 'Used', label: 'Used' },
];

const MarketplaceHomeScreen = ({ navigation }) => {
  const { isAuthenticated } = useAuth();
  const [featuredAds, setFeaturedAds] = useState([]);
  const [ads, setAds] = useState([]);
  const [groupedListings, setGroupedListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCondition, setSelectedCondition] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [dropdownStates, setDropdownStates] = useState({});
  const { setIsVisible } = useTabBarVisibility();
  const scrollY = useRef(0);
  const lastScrollY = useRef(0);

  const cities = [
    { id: 'all', label: 'All Locations' },
    { id: 'lahore', label: 'Lahore' },
    { id: 'karachi', label: 'Karachi' },
    { id: 'islamabad', label: 'Islamabad' },
    { id: 'faisalabad', label: 'Faisalabad' },
    { id: 'rawalpindi', label: 'Rawalpindi' },
    { id: 'multan', label: 'Multan' },
    { id: 'peshawar', label: 'Peshawar' },
    { id: 'quetta', label: 'Quetta' },
  ];

  // Check if any filters are applied
  const hasFilters = selectedCategory || selectedCondition || selectedLocation || searchQuery.trim() || minPrice || maxPrice;

  const loadData = useCallback(async (pageNum = 1, reset = false) => {
    try {
      if (reset) {
        setAds([]);
        setHasMore(true);
      }

      // If no filters, load grouped listings
      if (!hasFilters && reset) {
        const [featuredResponse, groupedResponse] = await Promise.all([
          marketplaceService.getFeaturedAds(),
          marketplaceService.getGroupedBySportsType(6), // 6 listings per category
        ]);

        if (featuredResponse.success) {
          setFeaturedAds(featuredResponse.data || []);
        }

        if (groupedResponse.success) {
          setGroupedListings(groupedResponse.data || []);
        }
        setLoading(false);
        setRefreshing(false);
        return;
      }

      // If filters are applied, load filtered ads
      const params = {
        page: pageNum,
        limit: 20,
      };

      // Add filters
      if (selectedCategory && selectedCategory !== 'all') {
        params.category = selectedCategory;
      }
      if (selectedCondition && selectedCondition !== 'all') {
        params.condition = selectedCondition;
      }
      if (selectedLocation && selectedLocation !== 'all') {
        params.location = selectedLocation;
      }
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      if (minPrice) {
        params.minPrice = Number(minPrice);
      }
      if (maxPrice) {
        params.maxPrice = Number(maxPrice);
      }

      const [featuredResponse, adsResponse] = await Promise.all([
        marketplaceService.getFeaturedAds(),
        marketplaceService.getAds(params),
      ]);

      if (featuredResponse.success) {
        setFeaturedAds(featuredResponse.data || []);
      }

      if (adsResponse.success) {
        const newAds = adsResponse.data || [];
        if (reset) {
          setAds(newAds);
        } else {
          setAds(prev => [...prev, ...newAds]);
        }

        const pagination = adsResponse.pagination;
        setHasMore(pagination && pagination.page < pagination.pages);
      }
    } catch (error) {
      console.error('Error loading marketplace data:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load marketplace ads',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [selectedCategory, selectedCondition, selectedLocation, searchQuery, minPrice, maxPrice, hasFilters]);

  useFocusEffect(
    useCallback(() => {
      setIsVisible(true);
      // No need to load categories anymore
      return () => {
        setIsVisible(true);
      };
    }, [setIsVisible]),
  );

  useEffect(() => {
      setPage(1);
      setAds([]);
    setHasMore(true);
    loadData(1, true);
  }, [selectedCategory, selectedCondition, selectedLocation, searchQuery, minPrice, maxPrice, loadData]);

  const toggleDropdown = useCallback(label => {
    setDropdownStates(prev => ({
      ...prev,
      [label]: !prev[label],
    }));
  }, []);

  const renderDropdown = useCallback(
    (label, items, selectedValue, onChange) => {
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
                <Ionicons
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
                  <Ionicons name="close" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              <ScrollView 
                style={styles.optionsList}
                showsVerticalScrollIndicator={true}
                nestedScrollEnabled={true}
              >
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
                    <Ionicons name="checkmark" size={20} color="#00FFA3" />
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
                        <Ionicons name="checkmark" size={20} color="#00FFA3" />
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

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setPage(1);
    loadData(1, true);
  }, [loadData]);

  const handleScroll = event => {
    const currentScrollY = event.nativeEvent.contentOffset.y;
    const scrollDifference = currentScrollY - lastScrollY.current;
    if (Math.abs(scrollDifference) > 10) {
      if (scrollDifference > 0 && currentScrollY > 50) {
        setIsVisible(false);
      } else if (scrollDifference < 0) {
        setIsVisible(true);
      }
    }
    lastScrollY.current = currentScrollY;
    scrollY.current = currentScrollY;
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory(null);
    setSelectedCondition(null);
    setSelectedLocation(null);
    setMinPrice('');
    setMaxPrice('');
    setAds([]);
    setGroupedListings([]);
  };

  const handleLoadMore = useCallback(() => {
    if (!loadingMore && hasMore && !loading) {
      setLoadingMore(true);
      setPage(prev => {
        const nextPage = prev + 1;
        loadData(nextPage, false);
        return nextPage;
      });
    }
  }, [loadingMore, hasMore, loading, loadData]);

  const handleAdPress = ad => {
    navigation.navigate('MarketplaceAdDetails', { adId: ad._id });
  };

  const handleWishlistPress = async ad => {
    try {
      await marketplaceService.toggleWishlist(ad._id);
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Wishlist updated',
      });
    } catch (error) {
      console.error('Error toggling wishlist:', error);
    }
  };

  // Custom feature badge appearance to match attached design
  const FeaturedBadge = () => (
    <View style={styles.featuredBadgeWrapper}>
      <View style={styles.featuredBadge}>
        <LinearGradient
          colors={['#00FFA3', '#00CFFF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.featuredGradient}
        >
          <Ionicons name="star" size={12} color="#000000" />
          <Text style={styles.featuredText}>Featured</Text>
        </LinearGradient>
      </View>
    </View>
  );

  // --- sticky featured ads section ---
  // Use this as FlatList's ListHeaderComponent and also inside stickyHeaderIndices
  const renderFeaturedCarousel = () => {
    if (featuredAds.length === 0) return null;

    return (
      <View style={styles.featuredSection}>
        <Text style={styles.sectionTitle}>Featured Ads</Text>
        <FlatList
          data={featuredAds}
          horizontal
          keyExtractor={ad => ad._id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.featuredScroll}
          renderItem={({ item: ad }) => (
            <TouchableOpacity
              key={ad._id}
              style={styles.featuredCard}
              onPress={() => handleAdPress(ad)}
              activeOpacity={0.9}
            >
              {ad.images && ad.images.length > 0 && (
                <View style={styles.featuredImageContainer}>
                  <View style={styles.featuredBadgeWrap}>
                    <FeaturedBadge />
                  </View>
                  <Image
                    source={{ uri: ad.images[0] }}
                    style={styles.featuredImageActual}
                    resizeMode="cover"
                  />
                </View>
              )}
              <View style={styles.featuredContent}>
                <Text style={styles.featuredTitle} numberOfLines={1}>
                  {ad.title}
                </Text>
                <Text style={styles.featuredPrice}>
                  Rs {ad.price?.toLocaleString()}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    );
  };

  const renderFilters = () => (
    <View style={styles.filtersContainer}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search marketplace..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Dropdowns */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}
      >
        {renderDropdown('Category', CATEGORIES, selectedCategory, setSelectedCategory)}
        {renderDropdown('Condition', CONDITIONS, selectedCondition, setSelectedCondition)}
        {renderDropdown('Location', cities, selectedLocation, setSelectedLocation)}
      </ScrollView>

      {/* Price Range */}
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
        {(selectedCategory || selectedCondition || selectedLocation || searchQuery || minPrice || maxPrice) && (
          <TouchableOpacity onPress={clearFilters} style={styles.clearButton}>
            <Ionicons name="close-circle" size={20} color="#00FFA3" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  // Satisfy sticky header by injecting the correct index
  // We'll use a wrapper so FlatList can stickyHeaderIndices={[0]}
  const ListHeader = () => (
    <View>
      {renderFilters()}
      {renderFeaturedCarousel()}
    </View>
  );

  // Render grouped listings by category with horizontal scroll
  const renderGroupedListings = () => {
    if (groupedListings.length === 0) return null;

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.groupedContent}
      >
        {groupedListings.map((group, index) => (
          <View key={group.category} style={styles.categorySection}>
            <View style={styles.categoryHeader}>
              <View style={styles.categoryHeaderLeft}>
                <Text style={styles.categoryTitle}>{group.category}</Text>
                <Text style={styles.categoryCount}>
                  ({group.totalCount} {group.totalCount === 1 ? 'listing' : 'listings'})
                </Text>
              </View>
              <TouchableOpacity
                style={styles.seeAllButton}
                onPress={() => {
                  navigation.navigate('MarketplaceCategory', {
                    category: group.category,
                  });
                }}
              >
                <Text style={styles.seeAllText}>See All</Text>
                <Ionicons name="chevron-forward" size={16} color="#00FFA3" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={group.listings}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={item => item._id}
              contentContainerStyle={styles.horizontalScrollContent}
              renderItem={({ item, index }) => (
                <View
                  style={[
                    styles.horizontalCardWrapper,
                    index === 0 && styles.firstCard,
                  ]}
                >
                  <MarketplaceListingCard
                    ad={item}
                    onPress={() => handleAdPress(item)}
                    onWishlistPress={() => handleWishlistPress(item)}
                  />
                </View>
              )}
            />
          </View>
        ))}
      </ScrollView>
    );
  };

  // Ads rendering
  const renderAd = ({ item, index }) => {
    const isLeftCol = index % 2 === 0;
    return (
      <View
        style={[
          styles.cardWrapper,
          {
            marginLeft: isLeftCol ? 0 : ITEM_HORIZONTAL_MARGIN,
            marginRight: isLeftCol ? ITEM_HORIZONTAL_MARGIN : 0,
            marginBottom: ITEM_VERTICAL_MARGIN,
            width: CARD_WIDTH,
          },
        ]}
      >
        <MarketplaceListingCard
          ad={item}
          onPress={() => handleAdPress(item)}
          onWishlistPress={() => handleWishlistPress(item)}
        />
      </View>
    );
  };

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#00FFA3" />
      </View>
    );
  };

  if (loading) {
    return (
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea} edges={[]}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={[]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Marketplace</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => navigation.navigate('MyMarketplaceAds')}
              style={styles.myAdsButton}
            >
              <Ionicons name="list-outline" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                if (isAuthenticated) {
                  navigation.navigate('CreateMarketplaceAd');
                } else {
                  Alert.alert(
                    'Login Required',
                    'Please login or signup to create an ad.',
                    [
                      {
                        text: 'Cancel',
                        style: 'cancel',
                      },
                      {
                        text: 'Login',
                        onPress: () => navigation.navigate('Login'),
                      },
                      {
                        text: 'Sign Up',
                        onPress: () => navigation.navigate('Signup'),
                      },
                    ]
                  );
                }
              }}
              style={styles.createButton}
            >
              <Ionicons name="add-circle" size={28} color="#00FFA3" />
            </TouchableOpacity>
          </View>
        </View>

        {hasFilters ? (
          <FlatList
            data={ads}
            renderItem={renderAd}
            keyExtractor={item => item._id}
            numColumns={NUM_COLUMNS}
            contentContainerStyle={styles.listContent}
            columnWrapperStyle={styles.rowContent}
            ListHeaderComponent={ListHeader}
            stickyHeaderIndices={[0]} // This keeps filters and featured section sticky
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor="#00FFA3"
              />
            }
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="storefront-outline" size={64} color="#666" />
                <Text style={styles.emptyText}>No ads found</Text>
                <Text style={styles.emptySubtext}>
                  Try adjusting your filters
                </Text>
              </View>
            }
          />
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor="#00FFA3"
              />
            }
            onScroll={handleScroll}
            scrollEventThrottle={16}
          >
            {ListHeader()}
            {groupedListings.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="storefront-outline" size={64} color="#666" />
                <Text style={styles.emptyText}>No ads found</Text>
                <Text style={styles.emptySubtext}>
                  Be the first to post an ad!
                </Text>
              </View>
            ) : (
              renderGroupedListings()
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  // ----------- FEATURED CHIP STYLES (from MarketplaceListingCard 177-211) -----------
  featuredChipGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 7,
    marginBottom: 6,
    // Shadow for iOS
    shadowColor: '#00FFA3',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    // Shadow for Android
    elevation: 3,
  },
  featuredChipText: {
    color: '#06101A',
    fontWeight: 'bold',
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    textAlignVertical: 'center',
  },
  // ----------- END FEATURED CHIP STYLES -----------

  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  safeArea: {
    flex: 1,
    paddingTop: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  myAdsButton: {
    marginRight: 12,
    padding: 4,
  },
  createButton: {
    padding: 4,
  },
  // Remove all the category/search UI styling/sidebar
  // Keep only featured section styling below and content list
  featuredSection: {
    backgroundColor: 'rgba(18,25,38,0.98)', // sticky background, solid enough
    paddingTop: 8,
    paddingBottom: 24, // Add more bottom padding to separate from categories
    zIndex: 100,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    paddingHorizontal: 16,
  },
  featuredScroll: {
    paddingHorizontal: 16,
  },
  featuredCard: {
    width: 160,
    marginRight: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  featuredImageContainer: {
    width: '100%',
    height: 90,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  // BADGE WRAPPER to position the badge as per new design (top left, floating)
  featuredBadgeWrap: {
    position: 'absolute',
    top: 10,
    left: 10,
    zIndex: 2,
    elevation: 3,
    borderRadius: 6,
    // Small shadow for "float" look
    shadowColor: '#00FFA3',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  featuredBadge: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#00FFA3',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    minWidth: 66,
  },
  featuredGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 0,
    paddingVertical: 1,
    minHeight: 26,
    minWidth: 80,
    borderRadius: 16,
  },
  featuredText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000000',
    marginLeft: 4,
    letterSpacing: 0.2,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  featuredImageActual: {
    width: '100%',
    height: '100%',
    borderRadius: 0,
  },
  featuredContent: {
    padding: 10,
  },
  featuredTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  featuredPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#00FFA3',
  },
  listContent: {
    paddingBottom: 20,
    paddingHorizontal: CONTAINER_PADDING,
  },
  rowContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardWrapper: {},
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  filtersContainer: {
    backgroundColor: 'rgba(13, 13, 58, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 255, 163, 0.2)',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
  },
  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  dropdownContainer: {
    marginRight: 8,
  },
  dropdownButton: {
    borderRadius: 10,
    overflow: 'visible',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    minHeight: 38,
    minWidth: 100,
    maxWidth: 150,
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
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    maxHeight: '80%',
    width: '90%',
    alignSelf: 'center',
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
  groupedContent: {
    paddingBottom: 20,
  },
  categorySection: {
    marginBottom: 32,
    marginTop: 24, // Add top margin for spacing from featured section
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: CONTAINER_PADDING,
  },
  categoryHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  categoryCount: {
    fontSize: 14,
    color: '#999',
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.3)',
  },
  seeAllText: {
    color: '#00FFA3',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  horizontalScrollContent: {
    paddingLeft: 0, // Remove left padding - start from edge
    paddingRight: CONTAINER_PADDING,
  },
  horizontalCardWrapper: {
    width: SCREEN_WIDTH * 0.62, // Smaller width like Airbnb mobile app (~62%)
    marginRight: 12, // Smaller margin between cards
  },
  firstCard: {
    marginLeft: CONTAINER_PADDING, // Add left margin only for first card
  },
});

export default MarketplaceHomeScreen;
