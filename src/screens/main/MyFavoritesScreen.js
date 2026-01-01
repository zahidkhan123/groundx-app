import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  RefreshControl,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { EnhancedGroundCard } from '../../components/home/EnhancedGroundCard';
import { FilterChips } from '../../components/home/FilterChips';
import Toast from 'react-native-toast-message';
import { favoritesAPI } from '../../api/favorites';
import { favoritesEvents } from '../../utils/favoritesEvents';
import { useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // 2 columns with margins

const CATEGORY_CHIPS = [
  { label: 'All', value: 'all' },
  { label: 'Cricket', value: 'cricket' },
  { label: 'Football', value: 'football' },
  { label: 'Badminton', value: 'badminton' },
];

const MyFavoritesScreen = ({ navigation }) => {
  const [savedGrounds, setSavedGrounds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadSavedGrounds(true);
    }, [])
  );

  useEffect(() => {
    loadSavedGrounds(true);
  }, [selectedCategory]);

  const loadSavedGrounds = async (reset = false) => {
    try {
      if (reset) {
        setLoading(true);
        setPage(1);
        setHasMore(true);
      }

      const currentPage = reset ? 1 : page;
      const response = await favoritesAPI.getFavorites(currentPage, 20);

      if (response.success) {
        const grounds = response.data.map((fav) => fav.ground);
        
        // Filter by category if not 'all'
        const filteredGrounds = selectedCategory === 'all'
          ? grounds
          : grounds.filter((g) => g.sportType === selectedCategory);

        if (reset) {
          setSavedGrounds(filteredGrounds);
        } else {
          setSavedGrounds((prev) => [...prev, ...filteredGrounds]);
        }

        // Check if there are more pages
        if (response.pagination) {
          setHasMore(currentPage < response.pagination.pages);
          setPage(currentPage + 1);
        } else {
          setHasMore(false);
        }
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.userMessage || 'Failed to load favorites',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadSavedGrounds(true);
  };

  const handleFavoritePress = async (groundId: string) => {
    try {
      await favoritesAPI.removeFavorite(groundId);
      setSavedGrounds((prev) => prev.filter((g) => g._id !== groundId));
      
      // Emit event for favorites change
      favoritesEvents.emitChanged(groundId, false);
      
      Toast.show({
        type: 'success',
        text1: 'Removed',
        text2: 'Ground removed from favorites',
      });
    } catch (error) {
      console.error('Error removing favorite:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.userMessage || 'Failed to remove favorite',
      });
    }
  };

  const renderGroundCard = ({ item, index }) => {
    const isLastInRow = (index + 1) % 2 === 0;
    
    return (
      <View style={[styles.cardWrapper, isLastInRow && styles.cardWrapperLast]}>
        <EnhancedGroundCard
          ground={item}
          onPress={() => navigation.navigate('GroundDetail', { groundId: item._id })}
          onFavoritePress={handleFavoritePress}
          isFavorite={true}
          showAvailability={false}
        />
      </View>
    );
  };

  const renderHeader = () => (
    <View>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            Favorites ({savedGrounds.length})
          </Text>
        </View>
      </View>
      <FilterChips
        chips={CATEGORY_CHIPS}
        selectedValue={selectedCategory}
        onSelect={setSelectedCategory}
      />
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Icon name="heart-outline" size={64} color="#666" />
      <Text style={styles.emptyTitle}>No Favorites Yet</Text>
      <Text style={styles.emptyText}>
        Save grounds to access them quickly
      </Text>
    </View>
  );

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
          </View>
        ) : (
          <FlatList
            data={savedGrounds}
            renderItem={renderGroundCard}
            keyExtractor={(item) => item._id}
            numColumns={2}
            ListHeaderComponent={renderHeader}
            ListEmptyComponent={renderEmpty}
            contentContainerStyle={[
              styles.listContent,
              savedGrounds.length === 0 && styles.emptyListContent,
            ]}
            columnWrapperStyle={savedGrounds.length > 0 ? styles.row : null}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#00FFA3"
                colors={['#00FFA3']}
              />
            }
            onEndReached={() => {
              if (hasMore && !loading) {
                loadSavedGrounds(false);
              }
            }}
            onEndReachedThreshold={0.5}
          />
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00FFA3',
  },
  listContent: {
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  cardWrapper: {
    width: CARD_WIDTH,
  },
  cardWrapperLast: {
    marginRight: 0,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default MyFavoritesScreen;
