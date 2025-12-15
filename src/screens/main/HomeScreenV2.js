// path: SportsHub/src/screens/main/HomeScreenV2.js
import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  StyleSheet,
  FlatList,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTabBarVisibility } from '../../context/TabBarVisibilityContext';
import { useFocusEffect } from '@react-navigation/native';
import { groundsAPI } from '../../api/grounds';
import { useAuth } from '../../context/AuthContext';
import Toast from 'react-native-toast-message';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const sportTypeToIcon = {
  cricket: 'baseball',
  football: 'football',
  hockey: 'football',
  badminton: 'tennisball',
  table_tennis: 'tennisball',
  volleyball: 'football',
  tennis: 'tennisball',
  basketball: 'basketball',
  baseball: 'baseball',
  kabaddi: 'football',
  squash: 'tennisball',
  golf: 'golf',
  rugby: 'football',
  athletics: 'runner',
  swimming: 'water',
  handball: 'football',
  chess: 'grid',
  cycling: 'bicycle',
  boxing: 'fitness',
};

export const HomeScreenV2 = ({ navigation }) => {
  const [selectedSport, setSelectedSport] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [grounds, setGrounds] = useState([]);
  const [groupedGrounds, setGroupedGrounds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const { setIsVisible } = useTabBarVisibility();
  const { user, isAuthenticated } = useAuth();
  const scrollY = useRef(0);
  const lastScrollY = useRef(0);

  const hasFilters = selectedSport || selectedCity;

  useFocusEffect(
    useCallback(() => {
      setIsVisible(true);
      return () => {
        setIsVisible(true);
      };
    }, [setIsVisible]),
  );

  const sports = [
    { id: 'cricket', label: 'Cricket', icon: 'baseball' },
    { id: 'football', label: 'Football', icon: 'football' },
    { id: 'hockey', label: 'Hockey', icon: 'football' },
    { id: 'badminton', label: 'Badminton', icon: 'tennisball' },
    { id: 'table_tennis', label: 'Table Tennis', icon: 'tennisball' },
    { id: 'volleyball', label: 'Volleyball', icon: 'football' },
    { id: 'tennis', label: 'Tennis', icon: 'tennisball' },
    { id: 'basketball', label: 'Basketball', icon: 'basketball' },
    { id: 'baseball', label: 'Baseball', icon: 'baseball' },
    { id: 'kabaddi', label: 'Kabaddi', icon: 'football' },
    { id: 'squash', label: 'Squash', icon: 'tennisball' },
    { id: 'golf', label: 'Golf', icon: 'golf' },
  ];

  const loadGrounds = useCallback(
    async (reset = false, showGrouped = true) => {
      try {
        if (reset) {
          setPage(1);
          setHasMore(true);
        }

        const params = {
          page: reset ? 1 : page,
          limit: 20,
        };

        if (selectedSport) params.sportType = selectedSport;
        if (selectedCity) params.city = selectedCity;

        if (!hasFilters && showGrouped) {
          // Load grouped by sport type
          const response = await groundsAPI.getGrounds({ limit: 6 });
          if (response.success) {
            // Group grounds by sport type
            const groundsData = response.data.grounds || [];
            const grouped = {};
            groundsData.forEach(ground => {
              if (!grouped[ground.sportType]) {
                grouped[ground.sportType] = [];
              }
              grouped[ground.sportType].push(ground);
            });
            const groupedArray = Object.keys(grouped).map(sportType => ({
              sportType,
              grounds: grouped[sportType],
              totalCount: grouped[sportType].length,
            }));
            setGroupedGrounds(groupedArray);
          }
        } else {
          // Load filtered grounds
          const response = await groundsAPI.getGrounds(params);
          if (response.success) {
            const newGrounds = response.data.grounds || [];
            if (reset) {
              setGrounds(newGrounds);
            } else {
              setGrounds(prev => [...prev, ...newGrounds]);
            }
            setHasMore(
              response.data.pagination?.page < response.data.pagination?.pages &&
                newGrounds.length > 0,
            );
          }
        }
      } catch (error) {
        console.error('Error loading grounds:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load grounds',
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [selectedSport, selectedCity, hasFilters, page],
  );

  useEffect(() => {
    loadGrounds(true, true);
  }, [selectedSport, selectedCity]);

  const onRefresh = () => {
    setRefreshing(true);
    setGrounds([]);
    setGroupedGrounds([]);
    loadGrounds(true, true);
  };

  const onEndReached = () => {
    if (!loadingMore && hasMore && hasFilters) {
      setLoadingMore(true);
      setPage(prev => prev + 1);
      loadGrounds(false, false);
    }
  };

  const handleScroll = event => {
    scrollY.current = event.nativeEvent.contentOffset.y;
    const scrollingDown = scrollY.current > lastScrollY.current;
    lastScrollY.current = scrollY.current;
  };

  const renderGroundCard = ({ item }) => {
    const sportIcon = sportTypeToIcon[item.sportType] || 'football';
    return (
      <TouchableOpacity
        style={styles.groundCard}
        onPress={() =>
          navigation.navigate('GroundDetail', { groundId: item._id })
        }
      >
        {item.images && item.images.length > 0 ? (
          <Image
            source={{ uri: item.images[0].url }}
            style={styles.groundImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.groundImagePlaceholder}>
            <Ionicons name={sportIcon} size={40} color="#666" />
          </View>
        )}
        <View style={styles.groundInfo}>
          <Text style={styles.groundName} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.groundMeta}>
            <Ionicons name="location-outline" size={14} color="#00FFA3" />
            <Text style={styles.groundLocation} numberOfLines={1}>
              {item.location.city}, {item.location.country}
            </Text>
          </View>
          <View style={styles.groundMeta}>
            <Ionicons name={sportIcon} size={14} color="#00FFA3" />
            <Text style={styles.groundSport}>{item.sportType}</Text>
          </View>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>
              PKR {item.pricing.basePrice}
              <Text style={styles.priceUnit}>/hour</Text>
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Text style={styles.headerTitle}>Sports Grounds</Text>
        {isAuthenticated && user?.role === 'ground_owner' && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('Create')}
          >
            <Ionicons name="add-circle" size={24} color="#00FFA3" />
          </TouchableOpacity>
        )}
      </View>

      {/* Sport Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        <TouchableOpacity
          style={[
            styles.filterChip,
            !selectedSport && styles.filterChipActive,
          ]}
          onPress={() => setSelectedSport(null)}
        >
          <Text
            style={[
              styles.filterChipText,
              !selectedSport && styles.filterChipTextActive,
            ]}
          >
            All Sports
          </Text>
        </TouchableOpacity>
        {sports.map(sport => (
          <TouchableOpacity
            key={sport.id}
            style={[
              styles.filterChip,
              selectedSport === sport.id && styles.filterChipActive,
            ]}
            onPress={() =>
              setSelectedSport(selectedSport === sport.id ? null : sport.id)
            }
          >
            <Ionicons
              name={sport.icon}
              size={16}
              color={selectedSport === sport.id ? '#000' : '#00FFA3'}
            />
            <Text
              style={[
                styles.filterChipText,
                selectedSport === sport.id && styles.filterChipTextActive,
              ]}
            >
              {sport.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderGroupedGrounds = () => {
    if (groupedGrounds.length === 0) return null;

    return (
      <ScrollView showsVerticalScrollIndicator={false}>
        {groupedGrounds.map((group, index) => (
          <View key={group.sportType} style={styles.groupContainer}>
            <View style={styles.groupHeader}>
              <Ionicons
                name={sportTypeToIcon[group.sportType] || 'football'}
                size={20}
                color="#00FFA3"
              />
              <Text style={styles.groupTitle}>
                {sports.find(s => s.id === group.sportType)?.label ||
                  group.sportType}
              </Text>
              <Text style={styles.groupCount}>
                ({group.totalCount}{' '}
                {group.totalCount === 1 ? 'ground' : 'grounds'})
              </Text>
            </View>
            <FlatList
              data={group.grounds}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={item => item._id}
              contentContainerStyle={styles.horizontalScrollContent}
              renderItem={renderGroundCard}
            />
            <TouchableOpacity
              style={styles.viewAllButton}
              onPress={() => {
                setSelectedSport(group.sportType);
                navigation.navigate('GroundsList', {
                  sportType: group.sportType,
                });
              }}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <Ionicons name="chevron-forward" size={16} color="#00FFA3" />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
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

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="football-outline" size={64} color="#666" />
      <Text style={styles.emptyText}>No grounds found</Text>
      <Text style={styles.emptySubtext}>
        Try adjusting your filters or check back later
      </Text>
    </View>
  );

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {loading && grounds.length === 0 && groupedGrounds.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
            <Text style={styles.loadingText}>Loading grounds...</Text>
          </View>
        ) : (
          <View style={styles.listWrapper}>
            <View style={styles.stickyHeaderWrapper}>{renderHeader()}</View>
            {hasFilters ? (
              <FlatList
                data={grounds}
                renderItem={renderGroundCard}
                keyExtractor={item => item._id}
                ListFooterComponent={renderFooter}
                ListEmptyComponent={renderEmpty}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                onEndReached={onEndReached}
                onEndReachedThreshold={0.5}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor="#00FFA3"
                    colors={['#00FFA3']}
                  />
                }
              />
            ) : (
              <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor="#00FFA3"
                    colors={['#00FFA3']}
                  />
                }
                onScroll={handleScroll}
                scrollEventThrottle={16}
              >
                {groupedGrounds.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <Ionicons name="football-outline" size={64} color="#666" />
                    <Text style={styles.emptyText}>No grounds found</Text>
                    <Text style={styles.emptySubtext}>
                      Be the first to add a ground!
                    </Text>
                  </View>
                ) : (
                  renderGroupedGrounds()
                )}
              </ScrollView>
            )}
          </View>
        )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 16,
    fontSize: 16,
  },
  listWrapper: {
    flex: 1,
  },
  stickyHeaderWrapper: {
    backgroundColor: 'transparent',
    paddingTop: 8,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  addButton: {
    padding: 4,
  },
  filterScroll: {
    marginHorizontal: -16,
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    borderWidth: 1,
    borderColor: '#00FFA3',
    gap: 6,
  },
  filterChipActive: {
    backgroundColor: '#00FFA3',
  },
  filterChipText: {
    color: '#00FFA3',
    fontSize: 14,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#000',
  },
  listContent: {
    padding: 16,
  },
  groundCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.2)',
  },
  groundImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#333',
  },
  groundImagePlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  groundInfo: {
    padding: 12,
  },
  groundName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  groundMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  groundLocation: {
    color: '#999',
    fontSize: 14,
  },
  groundSport: {
    color: '#999',
    fontSize: 14,
    textTransform: 'capitalize',
  },
  priceContainer: {
    marginTop: 8,
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00FFA3',
  },
  priceUnit: {
    fontSize: 14,
    color: '#999',
    fontWeight: 'normal',
  },
  groupContainer: {
    marginBottom: 24,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
    gap: 8,
  },
  groupTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  groupCount: {
    fontSize: 14,
    color: '#999',
  },
  horizontalScrollContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    marginTop: 8,
    gap: 4,
  },
  viewAllText: {
    color: '#00FFA3',
    fontSize: 14,
    fontWeight: '600',
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
});
