import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Ground } from '../../api/grounds';
import { GroundWithDistance } from '../../api/homepage';

interface EnhancedGroundCardProps {
  ground: Ground | GroundWithDistance;
  onPress: () => void;
  onFavoritePress?: (groundId: string) => void;
  isFavorite?: boolean;
  showAvailability?: boolean;
  // showFavoriteButton?: boolean;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // 2 columns with margins

export const EnhancedGroundCard: React.FC<EnhancedGroundCardProps> = ({
  ground,
  onPress,
  onFavoritePress,
  isFavorite = false,
  showAvailability = true,
  // showFavoriteButton = true,
}) => {
  const showFavoriteButton = true; // Always show favorite button
  const [favorite, setFavorite] = useState(isFavorite);
  const [loading, setLoading] = useState(false);
  const scaleAnim = new Animated.Value(1);

  useEffect(() => {
    setFavorite(isFavorite);
  }, [isFavorite]);

  const animatePress = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 0.9,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleFavoritePress = () => {
    if (loading) return;
    
    animatePress();
    const newFavoriteState = !favorite;
    setFavorite(newFavoriteState); // Optimistic update
    
    // Call parent callback - parent handles API call
    if (onFavoritePress) {
      onFavoritePress(ground._id);
    }
  };

  const imageUrl = ground.images && ground.images.length > 0
    ? ground.images[0].url
    : 'https://via.placeholder.com/300x200';

  const distanceText =
    'distanceKilometers' in ground && ground.distanceKilometers
      ? `${ground.distanceKilometers.toFixed(1)} km`
      : null;

  // Get dynamic rating from ground data
  const averageRating = ground.averageRating ?? 0;
  const totalReviews = ground.totalReviews ?? 0;
  const hasReviews = totalReviews > 0;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.9}
    >
      {/* Image Container */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: imageUrl }} style={styles.image} />
        
        {/* Favorite Icon - Wrapped in View to prevent event bubbling */}
        {showFavoriteButton && (
          <View
            style={styles.favoriteButtonContainer}
            onStartShouldSetResponder={() => true}
            onResponderTerminationRequest={() => false}
          >
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <TouchableOpacity
                style={[styles.favoriteButton, favorite && styles.favoriteButtonActive]}
                onPress={handleFavoritePress}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                disabled={loading}
                activeOpacity={0.7}
              >
                <Icon
                  name={favorite ? 'heart' : 'heart-outline'}
                  size={20}
                  color={favorite ? '#00FFA3' : '#FFFFFF'}
                />
              </TouchableOpacity>
            </Animated.View>
          </View>
        )}

        {/* Rating Badge or New Badge */}
        {hasReviews ? (
          <View style={styles.ratingBadge}>
            <Icon name="star" size={12} color="#FFD700" />
            <Text style={styles.ratingText}>{averageRating.toFixed(1)}</Text>
          </View>
        ) : (
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>New</Text>
          </View>
        )}

        {/* Availability Indicator */}
        {showAvailability && (
          <View style={styles.availabilityBadge}>
            <View style={styles.availabilityDot} />
            <Text style={styles.availabilityText}>Available</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {ground.name}
        </Text>
        
        <View style={styles.locationRow}>
          <Icon name="location-outline" size={12} color="#999" />
          <Text style={styles.location} numberOfLines={1}>
            {ground.location?.city}, {ground.location?.country}
          </Text>
        </View>

        {/* Review Count */}
        {hasReviews && (
          <Text style={styles.reviewCount}>
            ({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})
          </Text>
        )}

        <View style={styles.footer}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text style={styles.price}>
              PKR {ground.pricing?.basePrice}
            </Text>
            <Text style={[styles.priceUnit, { color: '#CCCCCC', marginLeft: 4 }]}>/hr</Text>
          </View>
          {distanceText && (
            <Text style={styles.distance}>{distanceText}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 140,
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a2e',
  },
  favoriteButtonContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 100,
  },
  favoriteButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 6,
  },
  favoriteButtonActive: {
    backgroundColor: 'rgba(0, 255, 163, 0.2)',
  },
  ratingBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  newBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0, 255, 163, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  newBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#000000',
  },
  reviewCount: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  availabilityBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  availabilityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    marginRight: 4,
  },
  availabilityText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  content: {
    padding: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  location: {
    fontSize: 12,
    color: '#999',
    marginLeft: 4,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: '#00FFA3',
  },
  priceUnit: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  distance: {
    fontSize: 11,
    color: '#999',
  },
});

