// path: mobile/src/components/home/FeaturedBanners.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  ScrollView,
} from 'react-native';
import { homepageAPI, Banner } from '../../api/homepage';
import { useNavigation } from '@react-navigation/native';
import { S3Image } from '../../components/S3Image';
import Icon from 'react-native-vector-icons/Ionicons';

const { width } = Dimensions.get('window');
const CARD_WIDTH = 280;
const CARD_HEIGHT = 180;

export const FeaturedBanners: React.FC = () => {
  const navigation = useNavigation();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFeaturedBanners();
  }, []);

  const loadFeaturedBanners = async () => {
    try {
      setLoading(true);
      const response = await homepageAPI.getBanners();
      if (response.success && response.data) {
        // Filter only featured_ground banners
        const featuredBanners = response.data.filter(
          (banner) => banner.type === 'featured_ground' && banner.isActive
        );
        setBanners(featuredBanners);
      }
    } catch (error) {
      console.error('Error loading featured banners:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBannerPress = (banner: Banner) => {
    homepageAPI.trackBannerClick(banner._id).catch(() => {});

    const groundId =
      typeof banner.groundId === 'string'
        ? banner.groundId
        : (banner.groundId as any)?._id || (banner.groundId as any)?.toString();

    if (groundId) {
      navigation.navigate('GroundDetail' as never, { groundId: String(groundId) } as never);
    } else {
      console.warn('Featured ground banner missing groundId:', banner._id);
      navigation.navigate('GroundsList' as never);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4ECDC4" />
      </View>
    );
  }

  if (banners.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Featured Grounds</Text>
          <Text style={styles.subtitle}>Discover premium featured sports grounds</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.bannersContainer}
      >
        {banners.map((banner) => {
          const imageUrl =
            banner.ground?.images && banner.ground.images.length > 0
              ? banner.ground.images[0].url
              : null;

          const location =
            banner.ground?.location
              ? `${banner.ground.location.city || ''}, ${banner.ground.location.country || ''}`
              : '';

          // Get dynamic rating from ground data
          const averageRating = banner.ground?.averageRating ?? 0;
          const totalReviews = banner.ground?.totalReviews ?? 0;
          const hasReviews = totalReviews > 0;

          // Only show availability if ground is present
          const showAvailability = !!banner.ground;

          // Distance (not showing in design, but pattern of EnhancedGroundCard)
          // const distanceText = banner.ground?.distanceKilometers
          //   ? `${banner.ground.distanceKilometers.toFixed(1)} km`
          //   : null;

          return (
            <TouchableOpacity
              key={banner._id}
              style={styles.bannerCard}
              onPress={() => handleBannerPress(banner)}
              activeOpacity={0.9}
            >
              {/* Image Container */}
              <View style={styles.imageContainer}>
                <S3Image
                  s3Key={banner.imageKey || banner.image || (banner.ground?.images?.[0]?.key ?? '')}
                  style={styles.image}
                  resizeMode="cover"
                />

                {/* Featured Badge (top-right; not actionable here) */}
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Featured</Text>
                </View>

                {/* Rating badge or New badge (top-left) */}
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

                {/* Availability Badge (bottom-left) */}
                {showAvailability && (
                  <View style={styles.availabilityBadge}>
                    <View style={styles.availabilityDot} />
                    <Text style={styles.availabilityText}>Available</Text>
                  </View>
                )}

                {/* Overlay gradient at bottom (for text contrast, similar to EnhancedGroundCard) */}
                <View style={styles.overlay} />
              </View>

              {/* Content */}
              <View style={styles.content}>
                <Text style={styles.name} numberOfLines={1}>
                  {banner.ground?.name || banner.title || 'Featured Ground'}
                </Text>

                {/* Location row */}
                <View style={styles.locationRow}>
                  <Icon name="location-outline" size={12} color="#999" />
                  <Text style={styles.location} numberOfLines={1}>
                    {location}
                  </Text>
                </View>

                <View style={styles.footer}>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                    <Text style={styles.price}>
                      PKR {banner.ground?.pricing?.basePrice ?? '--'}
                    </Text>
                    <Text style={styles.priceUnit}>/hr</Text>
                  </View>

                  {banner.ground?.distanceKilometers && (
                    <Text style={styles.distance}>
                      {banner.ground.distanceKilometers.toFixed(1)} km
                    </Text>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
    paddingHorizontal: 16,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#CCCCCC',
  },
  bannersContainer: {
    paddingRight: 16,
  },
  bannerCard: {
    width: CARD_WIDTH,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 8,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: CARD_HEIGHT,
    backgroundColor: '#161625',
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a2e',
  },
  // Changed featured badge color from red to a vibrant brand-green as example (or choose any suitable color)
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#34D399', // green-400 (tailwind style, a pleasant green)
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 2,
  },
  badgeText: {
    color: '#161625',
    fontSize: 10,
    fontWeight: '700',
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
    zIndex: 2,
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
    zIndex: 2,
  },
  newBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#000000',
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
    zIndex: 2,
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
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    zIndex: 1,
  },
  content: {
    padding: 12,
    backgroundColor: 'transparent',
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
    color: '#CCCCCC',
    marginLeft: 4,
    marginTop: 2,
  },
  distance: {
    fontSize: 11,
    color: '#999',
  },
});

