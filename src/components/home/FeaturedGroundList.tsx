// path: mobile/src/components/home/FeaturedGroundList.tsx
import React, { useEffect, useState } from 'react';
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
import { homepageAPI } from '../../api/homepage';
import { Ground } from '../../api/grounds';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // Same width as grid cards for consistency

export const FeaturedGroundList: React.FC = () => {
  const navigation = useNavigation();
  const [grounds, setGrounds] = useState<Ground[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFeaturedGrounds();
  }, []);

  const loadFeaturedGrounds = async () => {
    try {
      setLoading(true);
      const response = await homepageAPI.getFeaturedGrounds(10);
      if (response.success && response.data) {
        setGrounds(response.data);
      }
    } catch (error) {
      console.error('Error loading featured grounds:', error);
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
    (navigation as any).navigate('GroundsList', { featured: true });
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
        <Text style={styles.title}>Featured Grounds</Text>
        <TouchableOpacity onPress={handleViewAll}>
          <Text style={styles.viewAll}>View All</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.groundsContainer}
      >
        {grounds.map((ground) => (
          <View key={ground._id} style={styles.cardWrapper}>
            <EnhancedGroundCard
              ground={ground}
              onPress={() => handleGroundPress(ground)}
              onFavoritePress={handleFavoritePress}
              isFavorite={false}
              showAvailability={true}
              cardWidth={CARD_WIDTH}
              showFeaturedChip={true}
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

