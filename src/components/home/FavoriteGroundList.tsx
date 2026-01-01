// path: mobile/src/components/home/FavoriteGroundList.tsx
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { EnhancedGroundCard } from './EnhancedGroundCard';
import { favoritesAPI, Favorite } from '../../api/favorites';
import { homepageAPI } from '../../api/homepage';
import { useNavigation } from '@react-navigation/native';
import { authService } from '../../services/authService';
import Toast from 'react-native-toast-message';
import { favoritesEvents, FAVORITES_CHANGED_EVENT } from '../../utils/favoritesEvents';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // Same width as grid cards for consistency

export const FavoriteGroundList: React.FC = () => {
  const navigation = useNavigation();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const hasLoadedRef = useRef(false); // Track if initial load has completed
  const isLoadingRef = useRef(false); // Prevent concurrent loads

  useEffect(() => {
    checkAuthAndLoadFavorites();
    
    // Listen for favorites changed events - only reload when favorites actually change
    const favoritesSubscription = favoritesEvents.addListener(() => {
      if (isAuthenticated && hasLoadedRef.current) {
        // Only reload if we've already loaded once (silent refresh)
        loadFavorites(false); // false = don't show loader
      }
    });
    
    return () => {
      favoritesEvents.removeListener(favoritesSubscription);
    };
  }, [isAuthenticated]);

  const checkAuthAndLoadFavorites = async () => {
    try {
      const authenticated = await authService.isAuthenticated();
      setIsAuthenticated(authenticated);
      
      if (authenticated) {
        await loadFavorites(true); // true = show loader on initial load
      } else {
        setLoading(false);
        hasLoadedRef.current = true;
      }
    } catch (error) {
      console.error('Error checking authentication:', error);
      setLoading(false);
      hasLoadedRef.current = true;
    }
  };

  const loadFavorites = async (showLoader: boolean = false) => {
    // Prevent concurrent loads
    if (isLoadingRef.current) {
      return;
    }

    try {
      isLoadingRef.current = true;
      if (showLoader && !hasLoadedRef.current) {
        setLoading(true);
      }
      
      const response = await favoritesAPI.getFavorites(1, 20);
      if (response.success && response.data) {
        setFavorites(response.data);
        hasLoadedRef.current = true;
      }
    } catch (error: any) {
      console.error('Error loading favorite grounds:', error);
      // Don't show error if user is not authenticated (401/403)
      if (error?.response?.status !== 401 && error?.response?.status !== 403) {
        // Only show toast on initial load, not on silent refreshes
        if (showLoader && !hasLoadedRef.current) {
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Failed to load favorite grounds',
          });
        }
      }
      hasLoadedRef.current = true;
    } finally {
      setLoading(false);
      isLoadingRef.current = false;
    }
  };

  const handleGroundPress = (groundId: string) => {
    // Track click
    homepageAPI.trackGroundClick(groundId).catch(() => {
      // Silently fail if tracking fails
    });

    (navigation as any).navigate('GroundDetail', { groundId });
  };

  const handleFavoritePress = async (groundId: string) => {
    try {
      // Find the favorite to remove
      const favorite = favorites.find((fav) => fav.ground._id === groundId);
      
      if (favorite) {
        // Remove from favorites
        await favoritesAPI.removeFavorite(groundId);
        
        // Emit event for favorites change
        favoritesEvents.emitChanged(groundId, false);
        
        // Update local state
        setFavorites(favorites.filter((fav) => fav.ground._id !== groundId));
        
        Toast.show({
          type: 'success',
          text1: 'Removed',
          text2: 'Ground removed from favorites',
        });
      } else {
        // Add to favorites
        await favoritesAPI.addFavorite(groundId);
        
        // Emit event for favorites change
        favoritesEvents.emitChanged(groundId, true);
        
        // Reload favorites to get updated list (silent refresh)
        await loadFavorites(false);
        
        Toast.show({
          type: 'success',
          text1: 'Added',
          text2: 'Ground added to favorites',
        });
      }
    } catch (error: any) {
      console.error('Error toggling favorite:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.response?.data?.message || 'Failed to update favorite',
      });
    }
  };

  const handleViewAll = () => {
    navigation.navigate('MyFavorites' as never);
  };

  // Don't render if not authenticated or no favorites
  if (!isAuthenticated || (!loading && favorites.length === 0)) {
    return null;
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color="#4ECDC4" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Favorite Grounds</Text>
        <TouchableOpacity onPress={handleViewAll}>
          <Text style={styles.viewAll}>View All</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.groundsContainer}
      >
        {favorites.map((favorite) => (
          <View key={favorite._id} style={styles.cardWrapper}>
            <EnhancedGroundCard
              ground={favorite.ground}
              onPress={() => handleGroundPress(favorite.ground._id)}
              onFavoritePress={handleFavoritePress}
              isFavorite={true}
              showAvailability={true}
              cardWidth={CARD_WIDTH}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  viewAll: {
    fontSize: 14,
    color: '#00FFA3',
    fontWeight: '600',
  },
  groundsContainer: {
    paddingLeft: 16,
    paddingRight: 16,
  },
  cardWrapper: {
    width: CARD_WIDTH,
    marginRight: 12,
    overflow: 'hidden',
  },
  loadingContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});

