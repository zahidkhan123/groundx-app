import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { VerifiedBadge } from '../VerifiedBadge';

export const PostCard = ({
  profilePicUrl,
  name,
  subtitle,
  description,
  imageUrl,
  relativeTime,
  listingId,
  navigation,
  isVerified = false,
}) => {
  const handlePress = () => {
    if (navigation && listingId) {
      navigation.navigate('ListingDetails', { listingId });
    }
  };

  return (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.row}>
        <Image source={{ uri: profilePicUrl }} style={styles.profilePic} />
        <View style={styles.textContainer}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{name}</Text>
            {isVerified && <VerifiedBadge size="sm" style={styles.badge} />}
          </View>
          <View style={styles.subtitleContainer}>
            {typeof subtitle === 'string' ? (
              <Text style={styles.subtitle} numberOfLines={1} ellipsizeMode="tail">
                {subtitle}
              </Text>
            ) : (
              <View style={styles.subtitleWrapper}>{subtitle}</View>
            )}
          </View>
        </View>
      </View>
      <Text style={styles.description}>{description}</Text>

      {/* Bottom row with time and action icons */}
      <View style={styles.bottomRow}>
        <Text style={styles.timeText}>{relativeTime || 'Just now'}</Text>
        <TouchableOpacity style={styles.iconButton}>
          <LinearGradient
            colors={['#000000', '#0d0d3a', '#1a1a2e']}
            style={styles.iconGradient}
          >
            <Ionicons name="chatbubble-outline" size={18} color="#00FFA3" />
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton}>
          <LinearGradient
            colors={['#000000', '#0d0d3a', '#1a1a2e']}
            style={styles.iconGradient}
          >
            <Ionicons name="call-outline" size={18} color="#00FFA3" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    padding: 16,
    borderWidth: 1,
    borderColor: '#2a2d34',
    borderRadius: 12,
    backgroundColor: 'transparent',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  profilePic: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3b4754',
  },
  textContainer: {
    flex: 1,
    gap: 4,
    minWidth: 0, // Allow flex to shrink
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  name: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  badge: {
    // Spacing handled by nameRow gap
  },
  subtitleContainer: {
    flex: 1,
    minWidth: 0, // Allow flex to shrink
  },
  subtitleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  subtitle: {
    color: '#9cabba',
    fontSize: 12,
  },
  description: {
    color: '#ffffff',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 12,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#2a2d34',
    gap: 12,
  },
  timeText: {
    color: '#9cabba',
    fontSize: 12,
    flex: 1,
  },
  iconButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  iconGradient: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00FFA3',
  },
});
