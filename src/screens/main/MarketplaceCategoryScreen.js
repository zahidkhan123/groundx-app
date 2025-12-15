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
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import { useTabBarVisibility } from '../../context/TabBarVisibilityContext';
import MarketplaceListingCard from '../../components/MarketplaceListingCard';
import { marketplaceService } from '../../services/marketplaceService';
import Toast from 'react-native-toast-message';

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

const MarketplaceCategoryScreen = ({ route, navigation }) => {
  const { category } = route.params || {};
  const { setIsVisible } = useTabBarVisibility();
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setIsVisible(false);
      return () => {
        setIsVisible(true);
      };
    }, [setIsVisible]),
  );

  const loadData = useCallback(
    async (pageNum = 1, reset = false) => {
      try {
        if (reset) {
          setAds([]);
          setHasMore(true);
        }

        const params = {
          page: pageNum,
          limit: 20,
          category: category,
        };

        const adsResponse = await marketplaceService.getAds(params);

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
    },
    [category],
  );

  useEffect(() => {
    setPage(1);
    setAds([]);
    setHasMore(true);
    loadData(1, true);
  }, [category, loadData]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setPage(1);
    loadData(1, true);
  }, [loadData]);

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
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{category || 'Marketplace'}</Text>
            <View style={styles.placeholder} />
          </View>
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
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{category || 'Marketplace'}</Text>
          <View style={styles.placeholder} />
        </View>

        <FlatList
          data={ads}
          renderItem={renderAd}
          keyExtractor={item => item._id}
          numColumns={NUM_COLUMNS}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.rowContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#00FFA3"
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="storefront-outline" size={64} color="#666" />
              <Text style={styles.emptyText}>No ads found</Text>
              <Text style={styles.emptySubtext}>
                No {category} listings available
              </Text>
            </View>
          }
        />
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  safeArea: {
    flex: 1,
    paddingTop: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
});

export default MarketplaceCategoryScreen;

