// path: SportsHub/src/screens/main/BookingDetailScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { bookingsAPI, Booking } from '../../api/bookings';
import { reviewsAPI, Review } from '../../api/reviews';
import { ReviewModal } from '../../components/reviews/ReviewModal';
import { ReviewCard } from '../../components/reviews/ReviewCard';
import Toast from 'react-native-toast-message';
import { formatTime12Hour, formatTimeRange12Hour } from '../../utils/timeFormat';

interface BookingDetailScreenProps {
  navigation: any;
  route: { params: { bookingId: string } };
}

export default function BookingDetailScreen({
  navigation,
  route,
}: BookingDetailScreenProps) {
  const { bookingId } = route.params;
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewType, setReviewType] = useState<'user' | 'owner'>('user');
  const [userReview, setUserReview] = useState<Review | null>(null);
  const [ownerReview, setOwnerReview] = useState<Review | null>(null);
  const [hasUserReview, setHasUserReview] = useState(false);
  const [hasOwnerReview, setHasOwnerReview] = useState(false);
  const [canUserReview, setCanUserReview] = useState(false);
  const [canOwnerReview, setCanOwnerReview] = useState(false);
  console.log("booking",booking)
  useEffect(() => {
    loadBooking();
  }, [bookingId]);

  const loadBooking = async () => {
    try {
      setLoading(true);
      const response = await bookingsAPI.getBookingById(bookingId);
      if (response.success) {
        const bookingData = response.data;
        setBooking(bookingData);
        
        // Load reviews for this booking
        await loadReviews();
        
        // Check if user can review
        const isUserViewingOwnBooking = !bookingData.user;
        const isOwnerViewing = !!bookingData.user;
        
        if (isUserViewingOwnBooking && bookingData.status === 'completed' && bookingData.attended) {
          setCanUserReview(!hasUserReview);
        } else {
          setCanUserReview(false);
        }
        
        if (isOwnerViewing && bookingData.status === 'completed') {
          setCanOwnerReview(!hasOwnerReview);
        } else {
          setCanOwnerReview(false);
        }
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to load booking details',
        });
        navigation.goBack();
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to load booking details',
      });
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      const response = await reviewsAPI.getBookingReviews(bookingId);
      console.log('Reviews API response:', response);
      if (response.success && response.data) {
        console.log('Setting reviews:', {
          userReview: response.data.userReview,
          ownerReview: response.data.ownerReview,
        });
        setUserReview(response.data.userReview || null);
        setOwnerReview(response.data.ownerReview || null);
        setHasUserReview(!!response.data.userReview);
        setHasOwnerReview(!!response.data.ownerReview);
      } else {
        console.log('No reviews found or API error:', response);
      }
    } catch (error: any) {
      console.error('Error loading reviews:', error);
    }
  };

  const handleCancel = async () => {
    if (!booking) return;

    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await bookingsAPI.cancelBooking(bookingId);
              if (response.success) {
                Toast.show({
                  type: 'success',
                  text1: 'Booking Cancelled',
                  text2: response.data?.cancellationRefund
                    ? `Refund: PKR ${response.data.cancellationRefund}`
                    : 'No refund applicable',
                });
                loadBooking();
              } else {
                Toast.show({
                  type: 'error',
                  text1: 'Error',
                  text2: response.message || 'Failed to cancel booking',
                });
              }
            } catch (error: any) {
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error.message || 'Failed to cancel booking',
              });
            }
          },
        },
      ]
    );
  };

  const handleComplete = async () => {
    if (!booking) return;

    try {
      const response = await bookingsAPI.completeBooking(bookingId);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Booking Completed',
          text2: 'Booking marked as completed',
        });
        loadBooking();
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to complete booking',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to complete booking',
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return { color: '#FFA726', label: 'Upcoming' }; // Light orange
      case 'completed':
        return { color: '#4CAF50', label: 'Completed' }; // Green
      case 'cancelled':
        return { color: '#F44336', label: 'Cancelled' }; // Red
      case 'pending_payment':
        return { color: '#FF9800', label: 'Pending Payment' }; // Orange
      case 'refunded':
        return { color: '#9E9E9E', label: 'Refunded' }; // Gray
      default:
        return { color: '#666', label: status.toUpperCase() };
    }
  };

  const formatFullDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTimeRange24Hour = (startTime: string, endTime: string) => {
    return `${startTime} – ${endTime}`;
  };

  if (loading) {
    return (
      <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (!booking) {
    return null;
  }

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Booking Details</Text>
          <View style={styles.backButton} />
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Single Card with All Booking Details */}
          <View style={styles.mainCard}>
            {/* 1. Court Information */}
            <View style={styles.cardSection}>
              <Text style={styles.sectionTitle}>Court Information</Text>
              <View style={styles.infoRow}>
                <Icon name="location" size={20} color="#00FFA3" style={styles.icon} />
                <Text style={styles.infoValue}>
                  {booking.groundId?.name || 'N/A'}
                </Text>
              </View>
            </View>

            <View style={styles.cardDivider} />

            {/* 2. Date & Time */}
            <View style={styles.cardSection}>
              <Text style={styles.sectionTitle}>Date & Time</Text>
              <View style={styles.infoRow}>
                <Icon name="calendar" size={20} color="#00FFA3" style={styles.icon} />
                <Text style={styles.infoValue}>
                  {formatFullDate(booking.date)}
                </Text>
              </View>
              <View style={[styles.infoRow, styles.infoRowSpacing]}>
                <Icon name="time" size={20} color="#00FFA3" style={styles.icon} />
                <Text style={styles.infoValue}>
                  {formatTimeRange24Hour(booking.startTime, booking.endTime)}
                </Text>
              </View>
            </View>

            {/* 3. Contact Information */}
            {(booking.userId || (!booking.userId && booking.ground?.owner)) && (
              <>
                <View style={styles.cardDivider} />
                <View style={styles.cardSection}>
                  <Text style={styles.sectionTitle}>Contact Information</Text>
                  {booking.userId ? (
                    <>
                      <View style={styles.infoRow}>
                        <Icon name="person" size={20} color="#00FFA3" style={styles.icon} />
                        <Text style={styles.infoValue}>
                          {booking.userId?.fullName || 'N/A'}
                        </Text>
                      </View>
                      {booking.userId?.email && (
                        <View style={[styles.infoRow, styles.infoRowSpacing]}>
                          <Icon name="mail" size={20} color="#00FFA3" style={styles.icon} />
                          <Text style={styles.infoValue}>{booking.userId?.email || 'N/A'}</Text>
                        </View>
                      )}
                      {booking.userId?.phoneNumber && (
                        <View style={[styles.infoRow, styles.infoRowSpacing]}>
                          <Icon name="call" size={20} color="#00FFA3" style={styles.icon} />
                          <Text style={styles.infoValue}>{booking.userId?.phoneNumber}</Text>
                        </View>
                      )}
                    </>
                  ) : (
                    <>
                      {booking.ground?.owner?.fullName && (
                        <View style={styles.infoRow}>
                          <Icon name="person" size={20} color="#00FFA3" style={styles.icon} />
                          <Text style={styles.infoValue}>
                            {booking.ground.owner.fullName}
                          </Text>
                        </View>
                      )}
                      {booking.groundId?.owner?.email && (
                        <View style={[styles.infoRow, styles.infoRowSpacing]}>
                          <Icon name="mail" size={20} color="#00FFA3" style={styles.icon} />
                          <Text style={styles.infoValue}>{booking.ground.owner.email}</Text>
                        </View>
                      )}
                      {booking.ground?.owner?.phone && (
                        <View style={[styles.infoRow, styles.infoRowSpacing]}>
                          <Icon name="call" size={20} color="#00FFA3" style={styles.icon} />
                          <Text style={styles.infoValue}>{booking.ground.owner.phone}</Text>
                        </View>
                      )}
                    </>
                  )}
                </View>
              </>
            )}

            <View style={styles.cardDivider} />

            {/* 4. Booking Details */}
            <View style={styles.cardSection}>
              <Text style={styles.sectionTitle}>Booking Details</Text>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Total Price:</Text>
                <Text style={styles.detailValue}>Rs. {booking.totalAmount}</Text>
              </View>
              <View style={[styles.detailRow, styles.detailRowLast]}>
                <Text style={styles.detailLabel}>Status:</Text>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusBadge(booking.status).color },
                  ]}
                >
                  <Text style={styles.statusText}>
                    {getStatusBadge(booking.status).label}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* 5. Action Button */}
          {booking.status === 'confirmed' && (
            <View style={styles.actionButtonContainer}>
              <TouchableOpacity
                style={styles.cancelBookingButton}
                onPress={handleCancel}
              >
                <Icon name="trash-outline" size={20} color="#F44336" style={styles.cancelIcon} />
                <Text style={styles.cancelBookingButtonText}>Cancel Booking</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Additional Actions for Owners */}
          <View style={styles.actionsContainer}>
            {booking.status === 'pending_payment' && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() =>
                  navigation.navigate('BookingFlow', { bookingId: booking._id })
                }
              >
                <Text style={styles.actionButtonText}>Upload Payment Proof</Text>
              </TouchableOpacity>
            )}
            {booking.status === 'confirmed' && booking.user && (
              <TouchableOpacity
                style={[styles.actionButton, styles.completeButton]}
                onPress={handleComplete}
              >
                <Text style={styles.completeButtonText}>Mark as Completed</Text>
              </TouchableOpacity>
            )}
            {/* Reviews Section */}
            {booking.status === 'completed' && (
              <View style={styles.reviewsSection}>
                <Text style={styles.sectionTitle}>Reviews</Text>
                
                {/* User Review */}
                {!booking.user && booking.attended && (
                  <>
                    {hasUserReview && userReview ? (
                      <View style={styles.reviewCard}>
                        <Text style={styles.reviewLabel}>Your Review</Text>
                        <ReviewCard review={userReview} />
                      </View>
                    ) : canUserReview ? (
                      <TouchableOpacity
                        style={[styles.actionButton, styles.reviewButton]}
                        onPress={() => {
                          setReviewType('user');
                          setShowReviewModal(true);
                        }}
                      >
                        <Icon name="star-outline" size={20} color="#FFD700" style={{ marginRight: 8 }} />
                        <Text style={styles.reviewButtonText}>Write a Review</Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.infoBox}>
                        <Text style={styles.infoText}>
                          Waiting for owner to mark this booking as attended
                        </Text>
                      </View>
                    )}
                  </>
                )}

                {/* Owner Review */}
                {booking.user && (
                  <>
                    {hasOwnerReview && ownerReview ? (
                      <View style={styles.reviewCard}>
                        <Text style={styles.reviewLabel}>Owner's Review</Text>
                        <ReviewCard review={ownerReview} />
                      </View>
                    ) : canOwnerReview ? (
                      <TouchableOpacity
                        style={[styles.actionButton, styles.reviewButton]}
                        onPress={() => {
                          setReviewType('owner');
                          setShowReviewModal(true);
                        }}
                      >
                        <Icon name="star-outline" size={20} color="#FFD700" style={{ marginRight: 8 }} />
                        <Text style={styles.reviewButtonText}>Review User</Text>
                      </TouchableOpacity>
                    ) : null}
                  </>
                )}

                {/* Display User Review (for owners) */}
                {booking.user && hasUserReview && userReview && (
                  <View style={styles.reviewCard}>
                    <Text style={styles.reviewLabel}>User's Review</Text>
                    <ReviewCard review={userReview} />
                  </View>
                )}

                {/* Display Owner Review (for users) */}
                {!booking.user && hasOwnerReview && ownerReview && (
                  <View style={styles.reviewCard}>
                    <Text style={styles.reviewLabel}>Owner's Review</Text>
                    <ReviewCard review={ownerReview} />
                  </View>
                )}
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Review Modal */}
      {booking && (
        <ReviewModal
          visible={showReviewModal}
          onClose={() => {
            setShowReviewModal(false);
            loadBooking(); // Refresh to check if review was created
          }}
          bookingId={booking._id}
          groundName={booking.ground?.name}
          reviewType={reviewType}
          onSuccess={() => {
            setShowReviewModal(false);
            loadBooking();
          }}
        />
      )}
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
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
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
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  mainCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  cardSection: {
    marginBottom: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  cardDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0,
  },
  infoRowSpacing: {
    marginTop: 12,
  },
  icon: {
    marginRight: 12,
  },
  infoValue: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    flex: 1,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailRowLast: {
    marginBottom: 0,
  },
  detailLabel: {
    fontSize: 14,
    color: '#999',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'right',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    minWidth: 100,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  actionButtonContainer: {
    marginTop: 8,
    marginBottom: 24,
  },
  cancelBookingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#F44336',
    backgroundColor: 'transparent',
    width: '100%',
  },
  cancelIcon: {
    marginRight: 8,
  },
  cancelBookingButtonText: {
    color: '#F44336',
    fontSize: 16,
    fontWeight: '700',
  },
  actionsContainer: {
    marginTop: 8,
    marginBottom: 24,
  },
  actionButton: {
    backgroundColor: '#00FFA3',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  actionButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '700',
  },
  completeButton: {
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  completeButtonText: {
    color: '#2196F3',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
    borderWidth: 1,
    borderColor: '#F44336',
  },
  cancelButtonText: {
    color: '#F44336',
    fontSize: 16,
    fontWeight: '700',
  },
  reviewButton: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderWidth: 1,
    borderColor: '#FFD700',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewButtonText: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: '700',
  },
  attendedButton: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  attendedButtonText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '700',
  },
  reviewedBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderWidth: 1,
    borderColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  reviewedText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '700',
  },
  infoBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  infoText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
  },
  reviewsSection: {
    marginTop: 24,
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
  },
  reviewCard: {
    marginTop: 12,
  },
  reviewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

