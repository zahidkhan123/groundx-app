import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ListingCard = ({ listing, onPress }) => {
  const isBoosted =
    listing.isBoosted &&
    listing.boostExpiry &&
    new Date(listing.boostExpiry) > new Date();
  const isFeatured = listing.isFeatured;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.card}>
        {listing.images && listing.images.length > 0 && (
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: listing.images[0].url }}
              style={styles.image}
              resizeMode="cover"
            />

            {/* Featured Badge */}
            {isFeatured && (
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
            {isBoosted && (
              <View
                style={[
                  styles.boostBadgeWrapper,
                  isFeatured && styles.boostBadgeWrapperWithFeatured,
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
          </View>
        )}

        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={2}>
              {listing.title}
            </Text>
            {listing.rating > 0 && (
              <View style={styles.rating}>
                <Ionicons name="star" size={16} color="#FFD700" />
                <Text style={styles.ratingText}>
                  {listing.rating.toFixed(1)}
                </Text>
              </View>
            )}
          </View>

          {listing.description && (
            <Text style={styles.description} numberOfLines={2}>
              {listing.description}
            </Text>
          )}

          <View style={styles.footer}>
            {listing.location?.city && (
              <View style={styles.location}>
                <Ionicons name="location-outline" size={14} color="#999" />
                <Text style={styles.locationText}>{listing.location.city}</Text>
              </View>
            )}

            <View style={styles.badge}>
              <LinearGradient
                colors={['#00FFA3', '#00CFFF']}
                style={styles.badgeGradient}
              >
                <Text style={styles.badgeText}>
                  {listing.sportType.charAt(0).toUpperCase() +
                    listing.sportType.slice(1).replace('_', ' ')}
                </Text>
              </LinearGradient>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  featuredBadgeWrapper: {
    position: 'absolute',
    top: 9,
    left: 18,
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
    paddingHorizontal: 8,
    paddingVertical: 4,
    minHeight: 26,
    borderRadius: 16,
  },
  featuredText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000000',
    marginLeft: 4,
    letterSpacing: 0.2,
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
    paddingHorizontal: 8,
    paddingVertical: 4,
    minHeight: 26,
    borderRadius: 16,
  },
  boostText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 4,
    letterSpacing: 0.2,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    marginRight: 8,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: '#FFFFFF',
    marginLeft: 4,
  },
  description: {
    fontSize: 14,
    color: '#CCCCCC',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  locationText: {
    fontSize: 12,
    color: '#999',
    marginLeft: 4,
  },
  badge: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  badgeGradient: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0D0D0D',
  },
});

export default ListingCard;
