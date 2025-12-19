// path: SportsHub/src/components/reviews/ReviewList.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { ReviewCard } from './ReviewCard';
import { RatingBreakdown } from './RatingBreakdown';
import { reviewsAPI, Review, ReviewSort } from '../../api/reviews';
import Toast from 'react-native-toast-message';

/* 
NOTE for loader fix:
The loader for dynamic data (ActivityIndicator) should not block the entire screen.
Instead, place ActivityIndicator as an inline component within your list rendering,
e.g. inside FlatList's ListFooterComponent, or conditionally in the spot where reviews
are about to be shown—instead of full screen.
*/


interface ReviewListProps {
  groundId: string;
  filters?: {
    rating?: number;
    verifiedOnly?: boolean;
    tags?: string[];
    hasImages?: boolean;
    sort?: ReviewSort;
  };
  onReviewCountChange?: (count: number) => void;
}

export const ReviewList: React.FC<ReviewListProps> = ({
  groundId,
  filters = {},
  onReviewCountChange,
}) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const [sort, setSort] = useState<ReviewSort>(filters.sort || 'newest');
  const [selectedRating, setSelectedRating] = useState<number | null>(filters.rating || null);
  const [totalReviews, setTotalReviews] = useState(0);
  const [ratingBreakdown, setRatingBreakdown] = useState<{ 1: number; 2: number; 3: number; 4: number; 5: number }>({
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  });

  const loadReviews = async (reset: boolean = false) => {
    try {
      if (reset) {
        setLoading(true);
        setOffset(0);
        setReviews([]);
      }

      const response = await reviewsAPI.getGroundReviews(groundId, {
        ...filters,
        rating: selectedRating || undefined,
        sort,
        limit: 20,
        offset: reset ? 0 : offset,
      });

      if (response.success) {
        const newReviews = response.data;
        setReviews((prev) => (reset ? newReviews : [...prev, ...newReviews]));
        setHasMore(response.pagination.hasMore);
        setOffset((prev) => prev + newReviews.length);
        const total = response.pagination.total;
        setTotalReviews(total);
        if (response.ratingBreakdown) {
          setRatingBreakdown(response.ratingBreakdown);
        }
        onReviewCountChange?.(total);
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || 'Failed to load reviews',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadReviews(true);
  }, [groundId, sort, selectedRating, filters.verifiedOnly, filters.hasImages]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadReviews(true);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      setLoading(true);
      loadReviews(false);
    }
  };

  const handleSortChange = (newSort: ReviewSort) => {
    setSort(newSort);
  };

  const handleRatingFilter = (rating: number | null) => {
    setSelectedRating(rating);
    setOffset(0);
    setReviews([]);
  };

  return (
    <View style={styles.container}>
      {/* Rating Breakdown */}
      {totalReviews > 0 && (
        <RatingBreakdown
          ratingCounts={ratingBreakdown}
          totalReviews={totalReviews}
          onRatingFilter={handleRatingFilter}
          selectedRating={selectedRating}
        />
      )}

      {/* Sort Options */}
      <View style={styles.sortContainer}>
        <Text style={styles.sortLabel}>Sort by:</Text>
        <View style={styles.sortButtons}>
          {(['newest', 'highest', 'lowest', 'mostHelpful'] as ReviewSort[]).map((option) => (
            <TouchableOpacity
              key={option}
              style={[styles.sortButton, sort === option && styles.sortButtonActive]}
              onPress={() => handleSortChange(option)}
            >
              <Text
                style={[
                  styles.sortButtonText,
                  sort === option && styles.sortButtonTextActive,
                ]}
              >
                {option === 'newest' ? 'Newest' :
                 option === 'highest' ? 'Highest' :
                 option === 'lowest' ? 'Lowest' :
                 'Most Helpful'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Reviews List or Loader */}
      {loading && reviews.length === 0 ? (
        <View style={styles.inlineLoader}>
          <ActivityIndicator size="large" color="#00ff7f" />
        </View>
      ) : reviews.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No reviews yet</Text>
          <Text style={styles.emptySubtext}>Be the first to review this ground!</Text>
        </View> 
      ) : (
        <FlatList
          data={reviews}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => <ReviewCard review={item} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#00ff7f"
            />
          }
          ListFooterComponent={
            loading && reviews.length > 0 ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color="#00ff7f" />
              </View>
            ) : null
          }
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inlineLoader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  sortLabel: {
    fontSize: 14,
    color: '#999',
    fontWeight: '500',
  },
  sortButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  sortButtonActive: {
    backgroundColor: '#00ff7f',
    borderColor: '#00ff7f',
  },
  sortButtonText: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  sortButtonTextActive: {
    color: '#000',
  },
  listContent: {
    paddingBottom: 16,
  },
  footerLoader: {
    padding: 20,
    alignItems: 'center',
  },
});

