import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Toast from 'react-native-toast-message';

interface Review {
  _id: string;
  groundId: {
    _id: string;
    name: string;
  };
  userId: {
    _id: string;
    fullName?: string;
    name?: string;
    profileImage?: string;
  };
  rating: number;
  comment: string;
  createdAt: string;
}

interface GroupedReview {
  groundId: string;
  groundName: string;
  reviews: Review[];
}

export default function OwnerReviewsScreen({ navigation }: any) {
  const { user } = useAuth();
  const [groupedReviews, setGroupedReviews] = useState<GroupedReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchReviews = async () => {
    try {
      if (!user?._id) return;

      // Fetch reviews received for owner's grounds
      const response = await api.get('/reviews/received');
      if (response.data.success) {
        const reviews: Review[] = response.data.data || [];
        
        // Group reviews by ground
        const grouped: { [key: string]: GroupedReview } = {};
        reviews.forEach((review) => {
          const groundId = review.groundId?._id || 'unknown';
          const groundName = review.groundId?.name || 'Unknown Ground';
          
          if (!grouped[groundId]) {
            grouped[groundId] = {
              groundId,
              groundName,
              reviews: [],
            };
          }
          grouped[groundId].reviews.push(review);
        });

        setGroupedReviews(Object.values(grouped));
      }
    } catch (error: any) {
      console.error('Error fetching reviews:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load reviews',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [user?._id]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchReviews();
  };

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons
            key={star}
            name={star <= rating ? 'star' : 'star-outline'}
            size={16}
            color="#FFD700"
          />
        ))}
      </View>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    const names = name.split(' ');
    return names
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Received Reviews</Text>
          <Text style={styles.headerSubtitle}>
            Reviews for your grounds
          </Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {groupedReviews.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="star-outline" size={80} color="#666" />
              <Text style={styles.emptyText}>No reviews yet</Text>
              <Text style={styles.emptySubtext}>
                Reviews from players will appear here
              </Text>
            </View>
          ) : (
            groupedReviews.map((group) => (
              <View key={group.groundId} style={styles.groundSection}>
                <Text style={styles.groundName}>{group.groundName}</Text>
                {group.reviews.map((review) => (
                  <View key={review._id} style={styles.reviewCard}>
                    <View style={styles.reviewHeader}>
                      {review.userId?.profileImage ? (
                        <Image
                          source={{ uri: review.userId.profileImage }}
                          style={styles.avatar}
                        />
                      ) : (
                        <View style={[styles.avatar, styles.avatarPlaceholder]}>
                          <Text style={styles.avatarText}>
                            {getInitials(
                              review.userId?.fullName || review.userId?.name
                            )}
                          </Text>
                        </View>
                      )}
                      <View style={styles.reviewInfo}>
                        <Text style={styles.reviewerName}>
                          {review.userId?.fullName ||
                            review.userId?.name ||
                            'Anonymous'}
                        </Text>
                        {renderStars(review.rating)}
                        <Text style={styles.reviewDate}>
                          {formatDate(review.createdAt)}
                        </Text>
                      </View>
                    </View>
                    {review.comment && (
                      <Text style={styles.comment}>{review.comment}</Text>
                    )}
                  </View>
                ))}
              </View>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#999',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 0,
  },
  groundSection: {
    marginBottom: 24,
  },
  groundName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00FFA3',
    marginBottom: 12,
  },
  reviewCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  reviewHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  avatarPlaceholder: {
    backgroundColor: '#00FFA3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0D0D0D',
  },
  reviewInfo: {
    flex: 1,
  },
  reviewerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  reviewDate: {
    fontSize: 12,
    color: '#666',
  },
  comment: {
    fontSize: 14,
    color: '#CCCCCC',
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

