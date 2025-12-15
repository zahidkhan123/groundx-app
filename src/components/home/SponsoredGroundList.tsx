// path: mobile/src/components/home/SponsoredGroundList.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { EnhancedGroundCard } from './EnhancedGroundCard';
import { homepageAPI, Banner } from '../../api/homepage';
import { Ground, groundsAPI } from '../../api/grounds';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';

export const SponsoredGroundList: React.FC = () => {
  const navigation = useNavigation();
  const [grounds, setGrounds] = useState<Ground[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSponsoredGrounds();
  }, []);

  const loadSponsoredGrounds = async () => {
    try {
      setLoading(true);
      const response = await homepageAPI.getBanners();
      if (response.success && response.data) {
        // Filter only sponsored_ground banners
        const sponsoredBanners = response.data.filter(
          (banner) => banner.type === 'sponsored_ground' && banner.isActive && banner.groundId
        );
        
        // Fetch full ground details for each sponsored ground
        const groundPromises = sponsoredBanners.map(async (banner) => {
          try {
            const groundId = typeof banner.groundId === 'string' 
              ? banner.groundId 
              : (banner.groundId as any)?._id?.toString() || (banner.groundId as any)?.toString();
            
            if (groundId) {
              const groundResponse = await groundsAPI.getGroundById(groundId);
              if (groundResponse.success && groundResponse.data?.ground) {
                return groundResponse.data.ground as Ground;
              }
            }
            return null;
          } catch (error) {
            console.error(`Error fetching ground ${banner.groundId}:`, error);
            return null;
          }
        });
        
        const fetchedGrounds = await Promise.all(groundPromises);
        const validGrounds = fetchedGrounds.filter((ground): ground is Ground => ground !== null);
        
        setGrounds(validGrounds);
      }
    } catch (error) {
      console.error('Error loading sponsored grounds:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGroundPress = (ground: Ground) => {
    // Track click
    homepageAPI.trackGroundClick(ground._id).catch(() => {
      // Silently fail if tracking fails
    });

    (navigation as any).navigate('GroundDetail', { groundId: ground._id });
  };

  const handleFavoritePress = (groundId: string) => {
    // TODO: Implement favorite functionality
    Toast.show({
      type: 'info',
      text1: 'Favorite',
      text2: 'Favorite functionality coming soon',
    });
  };

  const handleViewAll = () => {
    (navigation as any).navigate('GroundsList', { sponsored: true });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color="#4ECDC4" />
      </View>
    );
  }

  if (grounds.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Sponsored Grounds</Text>
        <TouchableOpacity onPress={handleViewAll}>
          <Text style={styles.viewAll}>View All</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.groundsGrid}>
        {grounds
          ?.filter((ground) => ground && ground._id) // Filter out any invalid grounds
          .map((ground, index) => (
            <EnhancedGroundCard
              key={ground._id || `sponsored-ground-${index}`}
              ground={ground}
              onPress={() => handleGroundPress(ground)}
              onFavoritePress={handleFavoritePress}
              isFavorite={false}
              showAvailability={true}
            />
          ))}
      </View>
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
  groundsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  loadingContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});

