import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

interface RatingBreakdownProps {
  ratingCounts: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  totalReviews: number;
  onRatingFilter?: (rating: number | null) => void;
  selectedRating?: number | null;
}

export const RatingBreakdown: React.FC<RatingBreakdownProps> = ({
  ratingCounts,
  totalReviews,
  onRatingFilter,
  selectedRating,
}) => {
  const getPercentage = (count: number) => {
    if (totalReviews === 0) return 0;
    return (count / totalReviews) * 100;
  };

  const renderRatingBar = (rating: 5 | 4 | 3 | 2 | 1) => {
    const count = ratingCounts[rating];
    const percentage = getPercentage(count);
    const isSelected = selectedRating === rating;

    return (
      <TouchableOpacity
        key={rating}
        style={styles.ratingRow}
        onPress={() => onRatingFilter?.(isSelected ? null : rating)}
        activeOpacity={0.7}
      >
        <View style={styles.ratingLabel}>
          <Text style={[styles.ratingNumber, isSelected && styles.ratingNumberSelected]}>
            {rating}
          </Text>
          <Icon name="star" size={16} color="#FFD700" />
        </View>
        <View style={styles.barContainer}>
          <View style={styles.barBackground}>
            <View
              style={[
                styles.barFill,
                { width: `${percentage}%` },
                isSelected && styles.barFillSelected,
              ]}
            />
          </View>
        </View>
        <Text style={[styles.countText, isSelected && styles.countTextSelected]}>
          {count}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* <Text style={styles.title}>Rating</Text> */}
      <View style={styles.breakdownContainer}>
        {renderRatingBar(5)}
        {renderRatingBar(4)}
        {renderRatingBar(3)}
        {renderRatingBar(2)}
        {renderRatingBar(1)}
      </View>
      {selectedRating && (
        <TouchableOpacity
          style={styles.clearFilter}
          onPress={() => onRatingFilter?.(null)}
        >
          <Text style={styles.clearFilterText}>Clear filter</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  breakdownContainer: {
    gap: 12,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ratingLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    width: 40,
  },
  ratingNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    minWidth: 12,
  },
  ratingNumberSelected: {
    color: '#00FFA3',
  },
  barContainer: {
    flex: 1,
  },
  barBackground: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 4,
  },
  barFillSelected: {
    backgroundColor: '#00FFA3',
  },
  countText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#999',
    minWidth: 30,
    textAlign: 'right',
  },
  countTextSelected: {
    color: '#00FFA3',
    fontWeight: '600',
  },
  clearFilter: {
    marginTop: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  clearFilterText: {
    fontSize: 14,
    color: '#00FFA3',
    fontWeight: '500',
  },
});

