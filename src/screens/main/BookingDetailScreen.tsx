// path: Playlio/src/screens/main/BookingDetailScreen.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Share,
  Platform,
  Linking,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import { bookingsAPI, Booking } from '../../api/bookings';
import { reviewsAPI, Review } from '../../api/reviews';
import { ReviewModal } from '../../components/reviews/ReviewModal';
import { ReviewCard } from '../../components/reviews/ReviewCard';
import Toast from 'react-native-toast-message';
import { formatTime12Hour, formatTimeRange12Hour } from '../../utils/timeFormat';
import { getWhatsAppNumber, DEFAULT_WHATSAPP_NUMBER } from '../../config/paymentMethods';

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
  const [previousStatus, setPreviousStatus] = useState<string | null>(null);
  const [whatsappNumber, setWhatsappNumber] = useState<string>(DEFAULT_WHATSAPP_NUMBER);
  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasNavigatedRef = useRef(false);
  const isLoadingRef = useRef(false);
  const hasLoadedOnFocusRef = useRef(false);
  const loadBookingRef = useRef<(() => Promise<void>) | undefined>(undefined);
  
  const loadReviews = useCallback(async () => {
    try {
      const response = await reviewsAPI.getBookingReviews(bookingId);
      if (response.success && response.data) {
        setUserReview(response.data.userReview || null);
        setOwnerReview(response.data.ownerReview || null);
        setHasUserReview(!!response.data.userReview);
        setHasOwnerReview(!!response.data.ownerReview);
      }
    } catch (error: any) {
      console.error('Error loading reviews:', error);
    }
  }, [bookingId]);

  const loadBooking = useCallback(async () => {
    // Prevent duplicate calls
    if (isLoadingRef.current) {
      return;
    }
    
    try {
      isLoadingRef.current = true;
      setLoading(true);
      const response = await bookingsAPI.getBookingById(bookingId);
      if (response.success) {
        const bookingData = response.data;
        setBooking(bookingData);
        
        // Load reviews for this booking (separate call to avoid dependency issues)
        // Call loadReviews directly without adding it as dependency to prevent infinite loops
        try {
          const reviewsResponse = await reviewsAPI.getBookingReviews(bookingId);
          if (reviewsResponse.success && reviewsResponse.data) {
            setUserReview(reviewsResponse.data.userReview || null);
            setOwnerReview(reviewsResponse.data.ownerReview || null);
            setHasUserReview(!!reviewsResponse.data.userReview);
            setHasOwnerReview(!!reviewsResponse.data.ownerReview);
          }
        } catch (error: any) {
          console.error('Error loading reviews:', error);
        }
        
        // Check if user can review - use current state values, not dependencies
        const isUserViewingOwnBooking = !bookingData.user;
        const isOwnerViewing = !!bookingData.user;
        
        // We'll update review permissions after reviews are loaded
        // This will be handled in a separate effect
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
      isLoadingRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId]); // Remove navigation from dependencies to prevent unnecessary re-renders

  // Store latest loadBooking function in ref
  loadBookingRef.current = loadBooking;

  // Load booking when bookingId changes or on mount
  useEffect(() => {
    loadBooking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId]); // Only depend on bookingId, not loadBooking to avoid infinite loops

  // Load WhatsApp number from backend config
  useEffect(() => {
    const loadWhatsAppNumber = async () => {
      try {
        const whatsapp = await getWhatsAppNumber();
        setWhatsappNumber(whatsapp);
      } catch (error) {
        console.warn('Failed to load WhatsApp number, using default:', error);
      }
    };
    loadWhatsAppNumber();
  }, []);

  // Set up polling when booking status is pending
  useEffect(() => {
    // Clear any existing interval first
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }

    // Only set up polling if booking exists and is in pending state
    if (booking && (booking.status === 'pending_payment' || booking.status === 'pending_confirmation')) {
      const pollBooking = async () => {
        // Only poll if not already loading
        if (!isLoadingRef.current) {
          try {
            isLoadingRef.current = true;
            const response = await bookingsAPI.getBookingById(bookingId);
            if (response.success) {
              const bookingData = response.data;
              setBooking(bookingData);
              // Load reviews separately - call directly to avoid dependency issues
              try {
                const reviewsResponse = await reviewsAPI.getBookingReviews(bookingId);
                if (reviewsResponse.success && reviewsResponse.data) {
                  setUserReview(reviewsResponse.data.userReview || null);
                  setOwnerReview(reviewsResponse.data.ownerReview || null);
                  setHasUserReview(!!reviewsResponse.data.userReview);
                  setHasOwnerReview(!!reviewsResponse.data.ownerReview);
                }
              } catch (error) {
                // Silently fail during polling
                console.error('Error loading reviews during polling:', error);
              }
            }
          } catch (error) {
            // Silently fail during polling
            console.error('Polling error:', error);
          } finally {
            isLoadingRef.current = false;
          }
        }
      };
      
      pollingIntervalRef.current = setInterval(pollBooking, 5000); // Poll every 5 seconds
    }

    // Cleanup on unmount or when booking status changes
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [booking?.status, bookingId]); // Only depend on booking status and bookingId

  // Track initial mount to prevent useFocusEffect from running on first mount
  const isInitialMountRef = useRef(true);

  // Refresh booking when screen comes into focus (only once, not repeatedly)
  useFocusEffect(
    React.useCallback(() => {
      // Skip on initial mount - the useEffect will handle initial load
      if (isInitialMountRef.current) {
        isInitialMountRef.current = false;
        return;
      }
      
      // Only reload if we haven't loaded on this focus yet and not already loading
      if (!isLoadingRef.current && !hasLoadedOnFocusRef.current && loadBookingRef.current) {
        hasLoadedOnFocusRef.current = true;
        loadBookingRef.current();
      }
      
      // Cleanup function - clear interval when screen loses focus
      return () => {
        hasLoadedOnFocusRef.current = false;
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      };
    }, [bookingId]) // Only depend on bookingId - use ref for loadBooking to avoid re-runs
  );

  // Check if booking status changed to confirmed and reset navigation
  useEffect(() => {
    if (booking && booking.status === 'confirmed' && previousStatus && previousStatus !== 'confirmed' && !hasNavigatedRef.current) {
      // Booking was just confirmed, clear stack and navigate to MyBookings
      hasNavigatedRef.current = true;
      
      // Clear polling interval
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      
      Toast.show({
        type: 'success',
        text1: 'Booking Confirmed!',
        text2: 'Your booking has been confirmed',
      });
      
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' as never }],
        });
        // Navigate to MyBookings after reset
        setTimeout(() => {
          navigation.navigate('MyBookings');
        }, 100);
      }, 1500); // Small delay to show the toast
    }
    // Update previous status
    if (booking?.status) {
      setPreviousStatus(booking.status);
    }
  }, [booking?.status, previousStatus, navigation]);


  // Update review permissions when reviews or booking status changes
  useEffect(() => {
    if (!booking) return;
    
    const isUserViewingOwnBooking = !booking.user;
    const isOwnerViewing = !!booking.user;
    
    if (isUserViewingOwnBooking && booking.status === 'completed' && booking.attended) {
      setCanUserReview(!hasUserReview);
    } else {
      setCanUserReview(false);
    }
    
    if (isOwnerViewing && booking.status === 'completed') {
      setCanOwnerReview(!hasOwnerReview);
    } else {
      setCanOwnerReview(false);
    }
  }, [booking, hasUserReview, hasOwnerReview]);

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

  const generateShareMessage = (): string => {
    if (!booking) return '';

    // Handle both ground (populated) and groundId (might be populated as object or string)
    const ground = booking.ground || (typeof booking.groundId === 'object' && booking.groundId !== null ? booking.groundId : null);
    const groundName = ground?.name || 'Sports Ground';
    const sportType = ground?.sportType || 'Sport';
    const date = formatFullDate(booking.date);
    const timeRange = formatTimeRange12Hour(booking.startTime, booking.endTime);
    const location = ground?.location?.city || '';
    
    // Generate deep link - using ground ID if available, otherwise booking ID
    const groundId = ground?._id || (typeof booking.groundId === 'string' ? booking.groundId : '');
    const shareLink = groundId 
      ? `https://playlio.app/grounds/${groundId}`
      : `https://playlio.app/bookings/${booking._id}`;

    return `🏟️ ${groundName}

${sportType} • ${date}
⏰ ${timeRange}
📍 ${location}

Check it out: ${shareLink}`;
  };

  const handleShare = async () => {
    if (!booking) return;

    try {
      const shareMessage = generateShareMessage();
      
      const ground = booking.ground || (typeof booking.groundId === 'object' ? booking.groundId : null);
      const groundName = ground?.name || 'Booking';
      
      const result = await Share.share({
        message: shareMessage,
        title: `Share ${groundName}`,
      });

      if (result.action === Share.sharedAction) {
        Toast.show({
          type: 'success',
          text1: 'Shared!',
          text2: 'Booking details shared successfully',
        });
      }
      // If dismissed, no action needed
    } catch (error: any) {
      // Share is not available (e.g., on web or simulator without share support)
      Toast.show({
        type: 'info',
        text1: 'Share Unavailable',
        text2: Platform.OS === 'web' 
          ? 'Please use your browser\'s share button'
          : 'Sharing is not available on this device',
      });
    }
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
          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShare}
            activeOpacity={0.7}
          >
            <Icon name="share-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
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
              <>
                {/* WhatsApp Button for Bank Account Details */}
                {/* Show for all pending payments since there's no online payment */}
                {(!booking.paymentMethod || booking.paymentMethod !== 'cash') && (
                  <TouchableOpacity
                    style={styles.whatsappButton}
                    onPress={() => {
                      const phoneNumber = whatsappNumber.replace(/[^0-9]/g, '');
                      Linking.openURL(`whatsapp://send?phone=${phoneNumber}&text=Please provide bank account details for payment`);
                    }}
                  >
                    <Text style={styles.whatsappButtonText}>
                      📱 Get Bank Account Details via WhatsApp: {whatsappNumber}
                    </Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() =>
                    navigation.navigate('BookingFlow', { bookingId: booking._id })
                  }
                >
                  <Text style={styles.actionButtonText}>Upload Payment Proof</Text>
                </TouchableOpacity>
              </>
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
  shareButton: {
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
  whatsappButton: {
    backgroundColor: 'rgba(37, 211, 102, 0.2)',
    borderWidth: 1,
    borderColor: '#25D366',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  whatsappButtonText: {
    color: '#25D366',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

