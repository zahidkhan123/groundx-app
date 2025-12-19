// path: SportsHub/src/components/reviews/ReviewCard.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Review } from '../../api/reviews';
import { reviewsAPI } from '../../api/reviews';
import Toast from 'react-native-toast-message';

interface ReviewCardProps {
  review: Review;
  onHelpfulChange?: () => void;
  showGroundInfo?: boolean;
  isLoading?: boolean; // add loading prop
}

export const ReviewCard: React.FC<ReviewCardProps> = ({
  review,
  onHelpfulChange,
  showGroundInfo = false,
  isLoading = false, // add loading prop with default
}) => {
  // Loader should NOT be here in the card, but for demo, add if isLoading prop is set
  if (isLoading) {
    return (
      <View style={styles.loaderBelowFilter}>
        <ActivityIndicator size="large" color="#00ff7f" />
      </View>
    );
  }

  const [helpfulCount, setHelpfulCount] = useState(review.helpfulCount);
  const [isHelpful, setIsHelpful] = useState(false); // TODO: Check from user's helpfulUsers array
  const [markingHelpful, setMarkingHelpful] = useState(false);

  const handleMarkHelpful = async () => {
    if (markingHelpful) return;

    setMarkingHelpful(true);
    try {
      const response = await reviewsAPI.markHelpful(review._id);
      if (response.success) {
        setHelpfulCount(response.data.helpfulCount);
        setIsHelpful(response.data.isHelpful);
        onHelpfulChange?.();
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || 'Failed to update helpful status',
      });
    } finally {
      setMarkingHelpful(false);
    }
  };

  const handleReport = () => {
    Alert.alert(
      'Report Review',
      'Are you sure you want to report this review?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Report',
          style: 'destructive',
          onPress: () => {
            // TODO: Open report modal
            Toast.show({
              type: 'info',
              text1: 'Report',
              text2: 'Report functionality coming soon',
            });
          },
        },
      ]
    );
  };

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Text
            key={star}
            style={[styles.star, star <= rating && styles.starFilled]}
          >
            ★
          </Text>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          {review.userId && typeof review.userId === 'object' && 'profileImage' in review.userId && review.userId.profileImage ? (
            <Image
              source={{ uri: review.userId.profileImage }}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {review.userId && typeof review.userId === 'object' && 'fullName' in review.userId && review.userId.fullName
                  ? review.userId.fullName.charAt(0).toUpperCase()
                  : 'U'}
              </Text>
            </View>
          )}
          <View style={styles.userDetails}>
            <View style={styles.userNameRow}>
              <Text style={styles.userName}>
                {review.userId && typeof review.userId === 'object' && 'fullName' in review.userId && review.userId.fullName
                  ? review.userId.fullName
                  : 'Anonymous'}
              </Text>
              {review.isVerified && (
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>✓ Verified</Text>
                </View>
              )}
            </View>
            <Text style={styles.date}>
              {new Date(review.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
        {renderStars(review.rating)}
      </View>

      {/* Ground Info */}
      {showGroundInfo && review.ground && (
        <View style={styles.groundInfo}>
          <Text style={styles.groundName}>{review.ground.name}</Text>
          <Text style={styles.groundLocation}>{review.ground.location.city}</Text>
        </View>
      )}

      {/* Comment */}
      <Text style={styles.comment}>{review.comment}</Text>

      {/* Tags */}
      {review.tags && review.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {review.tags.map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Images */}
      {review.images && review.images.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.imagesContainer}
        >
          {review.images.map((uri, index) => (
            <Image key={index} source={{ uri }} style={styles.reviewImage} />
          ))}
        </ScrollView>
      )}

      {/* Owner Reply */}
      {review.ownerReply && (
        <View style={styles.ownerReplyContainer}>
          <Text style={styles.ownerReplyLabel}>Owner's Response:</Text>
          <Text style={styles.ownerReplyText}>{review.ownerReply.message}</Text>
          <Text style={styles.ownerReplyDate}>
            {new Date(review.ownerReply.createdAt).toLocaleDateString()}
          </Text>
        </View>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, isHelpful && styles.actionButtonActive]}
          onPress={handleMarkHelpful}
          disabled={markingHelpful}
        >
          <Text style={[styles.actionText, isHelpful && styles.actionTextActive]}>
            👍 Helpful ({helpfulCount})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleReport}>
          <Text style={styles.actionText}>Report</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  loaderBelowFilter: {
    marginVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00ff7f',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
  },
  userDetails: {
    flex: 1,
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  verifiedBadge: {
    backgroundColor: '#00ff7f',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  verifiedText: {
    fontSize: 10,
    color: '#000',
    fontWeight: '600',
  },
  date: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  star: {
    fontSize: 16,
    color: '#333',
  },
  starFilled: {
    color: '#FFD700',
  },
  groundInfo: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  groundName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00ff7f',
  },
  groundLocation: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  comment: {
    fontSize: 14,
    color: '#ccc',
    lineHeight: 20,
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    backgroundColor: 'rgba(0, 255, 127, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 127, 0.3)',
  },
  tagText: {
    fontSize: 12,
    color: '#00ff7f',
    textTransform: 'capitalize',
  },
  imagesContainer: {
    marginBottom: 12,
  },
  reviewImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginRight: 8,
  },
  ownerReplyContainer: {
    backgroundColor: 'rgba(0, 255, 127, 0.05)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#00ff7f',
  },
  ownerReplyLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#00ff7f',
    marginBottom: 4,
  },
  ownerReplyText: {
    fontSize: 14,
    color: '#ccc',
    marginBottom: 4,
  },
  ownerReplyDate: {
    fontSize: 12,
    color: '#999',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  actionButtonActive: {
    backgroundColor: 'rgba(0, 255, 127, 0.2)',
    borderColor: '#00ff7f',
  },
  actionText: {
    fontSize: 12,
    color: '#999',
  },
  actionTextActive: {
    color: '#00ff7f',
  },
});

