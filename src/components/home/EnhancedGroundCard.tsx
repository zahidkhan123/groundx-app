import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Ground, GroundWithDistance } from '../../api/grounds';

interface EnhancedGroundCardProps {
  ground: Ground | GroundWithDistance;
  onPress: () => void;
  onFavoritePress?: (groundId: string) => void;
  isFavorite?: boolean;
  showAvailability?: boolean;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // 2 columns with margins

export const EnhancedGroundCard: React.FC<EnhancedGroundCardProps> = ({
  ground,
  onPress,
  onFavoritePress,
  isFavorite = false,
  showAvailability = true,
}) => {
  const [favorite, setFavorite] = useState(isFavorite);

  const imageUrl = ground.images && ground.images.length > 0
    ? ground.images[0].url
    : 'https://via.placeholder.com/300x200';

  const distanceText =
    'distanceKilometers' in ground && ground.distanceKilometers
      ? `${ground.distanceKilometers.toFixed(1)} km`
      : null;

  const handleFavoritePress = () => {
    if (onFavoritePress) {
      setFavorite(!favorite);
      onFavoritePress(ground._id);
    }
  };

  // Mock rating - replace with actual rating from ground data if available
  const rating = 4.5;
  const reviewCount = 24;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.9}
    >
      {/* Image Container */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: imageUrl }} style={styles.image} />
        
        {/* Favorite Icon */}
        {onFavoritePress && (
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={(e) => {
              e.stopPropagation();
              handleFavoritePress();
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Icon
              name={favorite ? 'heart' : 'heart-outline'}
              size={20}
              color={favorite ? '#FF4444' : '#FFFFFF'}
            />
          </TouchableOpacity>
        )}

        {/* Rating Badge */}
        <View style={styles.ratingBadge}>
          <Icon name="star" size={12} color="#FFD700" />
          <Text style={styles.ratingText}>{rating}</Text>
        </View>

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
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 6,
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

