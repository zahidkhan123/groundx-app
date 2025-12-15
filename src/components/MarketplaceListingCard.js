import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';

const MarketplaceListingCard = ({
  ad,
  onPress,
  onWishlistPress,
  isWishlisted = false,
}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.card}>
        <View style={styles.imageContainer}>
          {ad.images && ad.images.length > 0 ? (
            <Image
              source={{ uri: ad.images[0] }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.noImagePlaceholder}>
              <Ionicons name="image-outline" size={40} color="#666" />
              <Text style={styles.noImageText}>No Image</Text>
            </View>
          )}

          {/* Featured Badge */}
          {ad.isFeatured && (
            <View style={styles.featuredBadgeWrapper}>
              <View style={styles.featuredBadge}>
                <LinearGradient
                  colors={['#00FFA3', '#00CFFF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.featuredGradient}
                >
                  <Ionicons name="star" size={12} color="#000000" />
                  <Text style={styles.featuredText}>Featured</Text>
                </LinearGradient>
              </View>
            </View>
          )}

          {/* Boost Badge - Show even if featured, positioned below featured badge */}
          {ad.isBoosted && (
            <View
              style={[
                styles.boostBadgeWrapper,
                ad.isFeatured && styles.boostBadgeWrapperWithFeatured,
              ]}
            >
              <View style={styles.boostBadge}>
                <LinearGradient
                  colors={['#FF6B6B', '#FF8E53']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.boostGradient}
                >
                  <Ionicons name="rocket" size={12} color="#FFFFFF" />
                  <Text style={styles.boostText}>Boosted</Text>
                </LinearGradient>
              </View>
            </View>
          )}

          {/* Wishlist Button - Airbnb style */}
          <TouchableOpacity
            style={styles.wishlistButton}
            onPress={e => {
              e.stopPropagation();
              onWishlistPress && onWishlistPress();
            }}
          >
            <Ionicons
              name={isWishlisted ? 'heart' : 'heart-outline'}
              size={18}
              color={isWishlisted ? '#FF3B5C' : '#333'}
            />
          </TouchableOpacity>
        </View>

        {/* Content - Airbnb style minimal */}
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
              {ad.title}
            </Text>
            <Text style={styles.price} numberOfLines={1}>
              Rs {ad.price?.toLocaleString()}
            </Text>
          </View>

          {/* Location - Airbnb style */}
          {ad.location && (
            <View style={styles.location}>
              <Ionicons name="location-outline" size={13} color="#999" />
              <Text
                style={styles.locationText}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {ad.location}
              </Text>
            </View>
          )}

          {/* Category and Condition badges - Airbnb style */}
          <View style={styles.badgeRow}>
            {ad.category && (
              <View style={styles.categoryBadge}>
                <Text
                  style={styles.categoryBadgeText}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {ad.category}
                </Text>
              </View>
            )}
            {ad.condition && (
              <View
                style={[
                  styles.conditionBadge,
                  ad.condition === 'New' ? styles.newBadge : styles.usedBadge,
                ]}
              >
                <Text style={styles.conditionText}>{ad.condition}</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginBottom: 12,
    marginHorizontal: 8,
  },
  card: {
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'visible',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 160,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  noImagePlaceholder: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageText: {
    color: '#666',
    marginTop: 4,
  },
  // Add a wrapper to provide spacing
  featuredBadgeWrapper: {
    position: 'absolute',
    top: 9, // add more spacing above
    left: 18, // add more spacing from the left
    zIndex: 21,
  },
  featuredBadge: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#00FFA3',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    minWidth: 66,
  },
  featuredGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 0,
    paddingVertical: 1,
    minHeight: 26,
    minWidth: 80,
    borderRadius: 16,
  },
  featuredText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000000',
    marginLeft: 4,
    letterSpacing: 0.2,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  boostBadgeWrapper: {
    position: 'absolute',
    top: 9,
    left: 18,
    zIndex: 20,
  },
  boostBadgeWrapperWithFeatured: {
    top: 45, // Position below featured badge
  },
  boostBadge: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    minWidth: 66,
  },
  boostGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 0,
    paddingVertical: 1,
    minHeight: 26,
    minWidth: 80,
    borderRadius: 16,
  },
  boostText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 4,
    letterSpacing: 0.2,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  wishlistButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
    flexShrink: 1,
    lineHeight: 20,
    minWidth: 0, // Important for text truncation in flexbox
  },
  price: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#00FFA3',
    flexShrink: 0, // Prevent price from shrinking
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    fontSize: 13,
    color: '#999',
    marginLeft: 4,
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  conditionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  newBadge: {
    backgroundColor: 'rgba(0, 255, 163, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.3)',
  },
  usedBadge: {
    backgroundColor: 'rgba(255, 193, 7, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.3)',
  },
  conditionText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#00FFA3',
  },
});

export default MarketplaceListingCard;
