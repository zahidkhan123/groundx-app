// path: mobile/src/components/home/GroundCard.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ground, GroundWithDistance } from '../../api/grounds';

interface GroundCardProps {
  ground: Ground | GroundWithDistance;
  onPress: () => void;
  style?: any; // Optional style override
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // 2 columns with margins

export const GroundCard: React.FC<GroundCardProps> = ({ ground, onPress, style }) => {
  const imageUrl = ground.images && ground.images.length > 0
    ? ground.images[0].url
    : 'https://via.placeholder.com/300x200';

  const distanceText =
    'distanceKilometers' in ground && ground.distanceKilometers
      ? `${ground.distanceKilometers.toFixed(1)} km`
      : null;

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Image source={{ uri: imageUrl }} style={styles.image} />
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {ground.name}
        </Text>
        <Text style={styles.sport}>{ground.sportType}</Text>
        <View style={styles.footer}>
          <Text style={styles.price}>
            PKR {ground.pricing.basePrice}/hr
          </Text>
          {distanceText && (
            <Text style={styles.distance}>{distanceText}</Text>
          )}
        </View>
        {ground.isFeatured && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Featured</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  image: {
    width: '100%',
    height: 120,
    backgroundColor: '#1a1a2e',
  },
  content: {
    padding: 12,
    backgroundColor: 'transparent',
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  sport: {
    fontSize: 12,
    color: '#CCCCCC',
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4ECDC4',
  },
  distance: {
    fontSize: 12,
    color: '#AAAAAA',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
});

