// path: SportsHub/src/screens/main/AnalyticsDashboardScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { getAnalyticsOverview, AnalyticsOverview } from '../../api/analytics';
import Toast from 'react-native-toast-message';

const GRADIENT_COLORS = ['#000000', '#0d0d3a', '#1a1a2e'];

interface AnalyticsDashboardScreenProps {
  navigation: any;
}

export default function AnalyticsDashboardScreen({
  navigation,
}: AnalyticsDashboardScreenProps) {
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await getAnalyticsOverview();
      setAnalytics(data);
    } catch (error: any) {
      console.error('Error loading analytics:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to load analytics',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAnalytics();
  };

  const formatCurrency = (amount: number) => {
    return `PKR ${amount.toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  const formatPercentage = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(1)}%`;
  };

  if (loading) {
    return (
      <LinearGradient colors={GRADIENT_COLORS} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
            <Text style={styles.loadingText}>Loading analytics...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (!analytics) {
    return (
      <LinearGradient colors={GRADIENT_COLORS} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Analytics</Text>
            <View style={styles.backButton} />
          </View>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Failed to load analytics data</Text>
            <TouchableOpacity onPress={loadAnalytics} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const { earnings, bookingSummary, slotUtilization, payoutSummary, ratingSnapshot } = analytics;

  return (
    <LinearGradient colors={GRADIENT_COLORS} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Icon name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Analytics</Text>
          <View style={styles.backButton} />
        </View>

        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00FFA3" />
          }
        >
          {/* Earnings Cards */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💰 Earnings</Text>
            <View style={styles.earningsRow}>
              <View style={styles.earningsCard}>
                <Text style={styles.earningsLabel}>Today</Text>
                <Text style={styles.earningsValue}>{formatCurrency(earnings.today)}</Text>
              </View>
              <View style={styles.earningsCard}>
                <Text style={styles.earningsLabel}>This Week</Text>
                <Text style={styles.earningsValue}>{formatCurrency(earnings.week)}</Text>
                <View style={styles.changeContainer}>
                  <Icon
                    name={earnings.weekOverWeekChange >= 0 ? 'trending-up' : 'trending-down'}
                    size={16}
                    color={earnings.weekOverWeekChange >= 0 ? '#00FFA3' : '#FF6B6B'}
                  />
                  <Text
                    style={[
                      styles.changeText,
                      {
                        color: earnings.weekOverWeekChange >= 0 ? '#00FFA3' : '#FF6B6B',
                      },
                    ]}
                  >
                    {formatPercentage(earnings.weekOverWeekChange)}
                  </Text>
                </View>
              </View>
              <View style={styles.earningsCard}>
                <Text style={styles.earningsLabel}>This Month</Text>
                <Text style={styles.earningsValue}>{formatCurrency(earnings.month)}</Text>
              </View>
            </View>
          </View>

          {/* Booking Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📅 Booking Summary</Text>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryValue}>{bookingSummary.total}</Text>
                <Text style={styles.summaryLabel}>Total</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={[styles.summaryValue, { color: '#00CFFF' }]}>
                  {bookingSummary.upcoming}
                </Text>
                <Text style={styles.summaryLabel}>Upcoming</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={[styles.summaryValue, { color: '#00FFA3' }]}>
                  {bookingSummary.completed}
                </Text>
                <Text style={styles.summaryLabel}>Completed</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={[styles.summaryValue, { color: '#FF6B6B' }]}>
                  {bookingSummary.cancelled}
                </Text>
                <Text style={styles.summaryLabel}>Cancelled</Text>
              </View>
            </View>
          </View>

          {/* Slot Utilization */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⏱ Slot Utilization</Text>
            <View style={styles.utilizationCard}>
              <View style={styles.utilizationRow}>
                <Text style={styles.utilizationLabel}>Total Slots</Text>
                <Text style={styles.utilizationValue}>{slotUtilization.totalSlots}</Text>
              </View>
              <View style={styles.utilizationRow}>
                <Text style={styles.utilizationLabel}>Booked Slots</Text>
                <Text style={styles.utilizationValue}>{slotUtilization.bookedSlots}</Text>
              </View>
              <View style={styles.utilizationRow}>
                <Text style={styles.utilizationLabel}>Utilization</Text>
                <Text style={[styles.utilizationValue, { color: '#00FFA3' }]}>
                  {slotUtilization.utilizationPercentage}%
                </Text>
              </View>
              <View style={styles.utilizationRow}>
                <Text style={styles.utilizationLabel}>Peak Time</Text>
                <View style={styles.peakBadge}>
                  <Icon name="time-outline" size={16} color="#00FFA3" />
                  <Text style={styles.peakText}>{slotUtilization.peakSlotLabel}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Payout Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💸 Payout Summary</Text>
            <View style={styles.payoutCard}>
              <View style={styles.payoutRow}>
                <Text style={styles.payoutLabel}>Gross Booking Amount</Text>
                <Text style={styles.payoutValue}>{formatCurrency(payoutSummary.grossBookingAmount)}</Text>
              </View>
              <View style={styles.payoutRow}>
                <Text style={styles.payoutLabel}>Platform Commission</Text>
                <Text style={[styles.payoutValue, { color: '#FF6B6B' }]}>
                  {formatCurrency(payoutSummary.platformCommission)}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.payoutRow}>
                <Text style={[styles.payoutLabel, styles.netLabel]}>Net Payout</Text>
                <Text style={[styles.payoutValue, styles.netValue]}>
                  {formatCurrency(payoutSummary.netPayout)}
                </Text>
              </View>
              <View style={styles.payoutRow}>
                <Text style={styles.payoutLabel}>Pending Payout</Text>
                <Text style={[styles.payoutValue, { color: '#00CFFF' }]}>
                  {formatCurrency(payoutSummary.pendingPayoutAmount)}
                </Text>
              </View>
              {payoutSummary.nextPayoutDate && (
                <View style={styles.payoutRow}>
                  <Text style={styles.payoutLabel}>Next Payout Date</Text>
                  <Text style={styles.payoutValue}>
                    {new Date(payoutSummary.nextPayoutDate).toLocaleDateString('en-PK', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Rating Snapshot */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⭐ Rating Snapshot</Text>
            <View style={styles.ratingCard}>
              <View style={styles.ratingHeader}>
                <View style={styles.ratingScore}>
                  <Icon name="star" size={32} color="#FFD700" />
                  <Text style={styles.ratingValue}>{ratingSnapshot.averageRating.toFixed(1)}</Text>
                </View>
                <Text style={styles.ratingCount}>
                  {ratingSnapshot.totalReviews} {ratingSnapshot.totalReviews === 1 ? 'review' : 'reviews'}
                </Text>
              </View>
              {ratingSnapshot.latestReviews.length > 0 && (
                <View style={styles.reviewsContainer}>
                  {ratingSnapshot.latestReviews.map((review, index) => (
                    <View key={index} style={styles.reviewItem}>
                      <View style={styles.reviewHeader}>
                        <View style={styles.starsContainer}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Icon
                              key={star}
                              name={star <= review.rating ? 'star' : 'star-outline'}
                              size={14}
                              color="#FFD700"
                            />
                          ))}
                        </View>
                      </View>
                      <Text style={styles.reviewComment} numberOfLines={3}>
                        {review.comment}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 12,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#00CFFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  earningsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  earningsCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  earningsLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  earningsValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00FFA3',
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  summaryCard: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#999',
  },
  utilizationCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  utilizationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  utilizationLabel: {
    fontSize: 14,
    color: '#999',
  },
  utilizationValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  peakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  peakText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00FFA3',
  },
  payoutCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  payoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  payoutLabel: {
    fontSize: 14,
    color: '#999',
  },
  payoutValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 12,
  },
  netLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00FFA3',
  },
  netValue: {
    fontSize: 20,
    color: '#00FFA3',
  },
  ratingCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  ratingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  ratingScore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  ratingCount: {
    fontSize: 14,
    color: '#999',
  },
  reviewsContainer: {
    gap: 12,
  },
  reviewItem: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  reviewHeader: {
    marginBottom: 8,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  reviewComment: {
    fontSize: 14,
    color: '#fff',
    lineHeight: 20,
  },
});

