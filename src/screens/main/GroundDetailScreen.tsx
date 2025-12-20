import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  FlatList,
  Dimensions,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { groundsAPI, Ground } from '../../api/grounds';
import { bookingsAPI } from '../../api/bookings';
import Toast from 'react-native-toast-message';
import { useAuth } from '../../context/AuthContext';
import { formatTime12Hour, formatTimeRange12Hour } from '../../utils/timeFormat';
import { SlotSelector, TimeSlot } from '../../components/grounds/SlotSelector';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface GroundDetailScreenProps {
  navigation: any;
  route: { params: { groundId: string } };
}

export default function GroundDetailScreen({
  navigation,
  route,
}: GroundDetailScreenProps) {
  const { groundId } = route.params;
  const { user } = useAuth();
  const [ground, setGround] = useState<Ground | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<{ start: string; end: string } | null>(null);
  const [availability, setAvailability] = useState<any>(null);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [slotType, setSlotType] = useState<'1h' | '3h' | '4h' | 'whole_day'>('1h');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const imageFlatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadGround();
  }, [groundId]);

  useEffect(() => {
    loadAvailability();
  }, [groundId, selectedDate, slotType]);

  const loadGround = async () => {
    try {
      setLoading(true);
      const response = await groundsAPI.getGroundById(groundId);
      if (response.success) {
        setGround(response.data.ground);
      } else {
        Toast.show({
          type: 'error',
          text1: <Text>Error</Text>,
          text2: <Text>{response.message || 'Failed to load ground details'}</Text>,
        });
        navigation.goBack();
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: <Text>Error</Text>,
        text2: <Text>{error.message || 'Failed to load ground details'}</Text>,
      });
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const loadAvailability = async () => {
    if (!groundId) return;
    try {
      setLoadingAvailability(true);
      const dateStr = selectedDate.toISOString().split('T')[0];
      let slotDuration: string | undefined;
      if (slotType === '3h') {
        slotDuration = '180';
      } else if (slotType === '4h') {
        slotDuration = '240';
      } else if (slotType === 'whole_day') {
        slotDuration = 'whole_day';
      } else {
        slotDuration = '60'; // Default 1 hour
      }

      const response = await groundsAPI.getAvailability(groundId, dateStr, slotDuration);

      if (response.success) {
        setAvailability(response.data);
        setSelectedSlot(null);
      } else {
        // API responded but success=false
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to load availability',
        });
        setAvailability(null);
      }
    } catch (error: any) {
      // Show user-friendly error message if network error occurs
      // Axios error has typical structure for network errors
      let message = 'Failed to load availability.';
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        message = 'Network error. Please check your internet connection.';
      } else if (error?.response?.data?.message) {
        message = error.response.data.message;
      } else if (error?.userMessage) {
        message = error.userMessage;
      } else if (typeof error.message === 'string') {
        message = error.message;
      }
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: message,
      });
      setAvailability(null);
      // Still optionally log for developers
      console.error('Failed to load availability:', error);
    } finally {
      setLoadingAvailability(false);
    }
  };

  const handleBookNow = () => {
    if (!selectedSlot) {
      Toast.show({
        type: 'error',
        text1: 'Please select a time slot',
      });
      return;
    }

    if (!user) {
      Toast.show({
        type: 'error',
        text1: 'Please login to book',
      });
      navigation.navigate('Login');
      return;
    }

    navigation.navigate('BookingFlow', {
      groundId,
      ground,
      date: selectedDate.toISOString().split('T')[0],
      startTime: selectedSlot.start,
      endTime: selectedSlot.end,
      slotPrice: selectedSlotData?.price,
      priceBreakdown: selectedSlotData?.priceBreakdown,
    });
  };

  const generateTimeSlots = () => {
    if (!ground || !availability) return [];

    const slots = availability.slots?.map((s: any) => {
      const slotPrice = s.priceBreakdown?.finalPrice ?? s.price ?? 0;
      return {
        start: s.startTime,
        end: s.endTime,
        available: s.available,
        status: s.status || (s.available ? 'available' : 'booked'),
        price: slotPrice,
        priceBreakdown: s.priceBreakdown,
      };
    }) || [];

    return slots;
  };

  const timeSlots = useMemo(() => generateTimeSlots(), [ground, availability]);

  const getSelectedSlotData = () => {
    if (!selectedSlot || !timeSlots || timeSlots.length === 0) return null;
    return timeSlots.find(
      (slot) => slot.start === selectedSlot.start && slot.end === selectedSlot.end
    );
  };

  const selectedSlotData = useMemo(() => getSelectedSlotData(), [selectedSlot, timeSlots]);
  const totalPrice = selectedSlotData?.price || 0;
  const priceBreakdown = selectedSlotData?.priceBreakdown;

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

  if (!ground) {
    return null;
  }

  const isOwner = user && 
    user.role === 'ground_owner' && 
    ground.ownerId && 
    (typeof ground.ownerId === 'string' 
      ? ground.ownerId === user._id 
      : (typeof ground.ownerId === 'object' && ground.ownerId._id
          ? ground.ownerId._id.toString() === user._id
          : ground.ownerId.toString() === user._id));

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header with back and edit button */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
            <Icon name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          {isOwner && (
            <TouchableOpacity
              onPress={() => navigation.navigate('EditGround', { groundId: ground._id })}
              style={styles.editButton}
            >
              <Icon name="create-outline" size={24} color="#00FFA3" />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Image Gallery - Slider for more than 2 images */}
        {ground.images && ground.images.length > 0 && (
          <View style={styles.imageGalleryContainer}>
            {ground.images.length > 2 ? (
              <>
                <FlatList
                  ref={imageFlatListRef}
                  data={ground.images}
                  renderItem={({ item }) => (
                    <View style={styles.sliderImageContainer}>
                      <Image
                        source={{ uri: item.url }}
                        style={styles.sliderImage}
                        resizeMode="cover"
                      />
                    </View>
                  )}
                  keyExtractor={(item, index) => `image-${index}`}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  onMomentumScrollEnd={(event) => {
                    const index = Math.round(
                      event.nativeEvent.contentOffset.x / SCREEN_WIDTH
                    );
                    setCurrentImageIndex(index);
                  }}
                  getItemLayout={(_, index) => ({
                    length: SCREEN_WIDTH,
                    offset: SCREEN_WIDTH * index,
                    index,
                  })}
                  decelerationRate="fast"
                />
                {/* Pagination Dots */}
                <View style={styles.paginationContainer}>
                  {ground.images.map((_, index) => (
                    <View
                      key={index}
                      style={[
                        styles.paginationDot,
                        index === currentImageIndex && styles.paginationDotActive,
                      ]}
                    />
                  ))}
                </View>
              </>
            ) : (
              // Show static images if 2 or fewer
              <View style={styles.staticImageContainer}>
                {ground.images.map((img, index) => (
                  <Image
                    key={index}
                    source={{ uri: img.url }}
                    style={styles.staticImage}
                    resizeMode="cover"
                  />
                ))}
              </View>
            )}
          </View>
        )}

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{ground.name}</Text>
            <View style={styles.verifiedBadge}>
              <Icon name="checkmark-circle" size={20} color="#00FFA3" />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <Icon name="location-outline" size={18} color="#999" />
            <Text style={styles.metaText}>
              <Text>{ground.location.address}, {ground.location.city}</Text>
            </Text>
          </View>

          <View style={styles.ratingRow}>
            {ground.totalReviews && ground.totalReviews > 0 ? (
              <View style={styles.ratingContainer}>
                <Icon name="star" size={18} color="#FFD700" />
                <Text style={styles.ratingText}>
                  <Text>{ground.averageRating?.toFixed(1) ?? '0.0'}</Text>
                </Text>
                <Text style={styles.reviewCount}>
                  <Text>({ground.totalReviews} {ground.totalReviews === 1 ? 'review' : 'reviews'})</Text>
                </Text>
              </View>
            ) : (
              <View style={styles.newBadgeContainer}>
                <Text style={styles.newBadgeText}>New Ground</Text>
              </View>
            )}
          </View>

          {/* Reviews Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                <Text>Reviews</Text>
              </Text>
              {ground.totalReviews && ground.totalReviews > 0 && (
                <TouchableOpacity
                  onPress={() => navigation.navigate('GroundReviews', {
                    groundId: ground._id,
                    groundName: ground.name,
                  })}
                  style={styles.seeAllButton}
                >
                  <Text style={styles.seeAllText}>
                    <Text>See All</Text>
                  </Text>
                  <Icon name="chevron-forward" size={16} color="#00FFA3" />
                </TouchableOpacity>
              )}
            </View>
            {ground.totalReviews && ground.totalReviews > 0 ? (
              <View style={styles.reviewsPreview}>
                <Text style={styles.reviewsPreviewText}>
                  <Text>
                    {ground.totalReviews} {ground.totalReviews === 1 ? 'review' : 'reviews'} available
                  </Text>
                </Text>
                <Text style={styles.reviewsPreviewSubtext}>
                  <Text>Tap "See All" to read what others are saying about this ground</Text>
                </Text>
              </View>
            ) : (
              <View style={styles.noReviewsContainer}>
                <Icon name="star-outline" size={32} color="#666" />
                <Text style={styles.noReviewsText}>
                  <Text>No reviews yet</Text>
                </Text>
                <Text style={styles.noReviewsSubtext}>
                  <Text>Be the first to review this ground!</Text>
                </Text>
              </View>
            )}
          </View>

          {ground.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                <Text>Description</Text>
              </Text>
              <Text style={styles.description}>
                <Text>{ground.description}</Text>
              </Text>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Text>Pricing</Text>
            </Text>
            <Text style={styles.price}>
              <Text>PKR {ground.pricing.basePrice} per hour</Text>
            </Text>
          </View>

          {ground.facilities && ground.facilities.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                <Text>Facilities</Text>
              </Text>
              <View style={styles.facilitiesContainer}>
                {ground.facilities.map((facility, index) => (
                  <View key={index} style={styles.facilityTag}>
                    <Text style={styles.facilityText}>
                      <Text>{facility}</Text>
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Text>Select Date & Time</Text>
            </Text>
            <View style={styles.dateSelector}>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Icon name="calendar-outline" size={20} color="#00FFA3" />
                <Text style={styles.dateText}>
                  <Text>{selectedDate.toLocaleDateString()}</Text>
                </Text>
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={selectedDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  minimumDate={new Date()}
                  onChange={(event, date) => {
                    setShowDatePicker(Platform.OS === 'ios');
                    if (date && event.type !== 'dismissed') {
                      setSelectedDate(date);
                      setSelectedSlot(null);
                    }
                  }}
                />
              )}
            </View>
            
            <View style={styles.slotTypeSelector}>
              <Text style={styles.slotTypeLabel}>
                <Text>Slot Duration</Text>
              </Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={slotType}
                  onValueChange={(value) => setSlotType(value)}
                  style={styles.picker}
                  dropdownIconColor="#00FFA3"
                >
                  <Picker.Item label="1 Hour" value="1h" />
                  <Picker.Item label="3 Hours" value="3h" />
                  <Picker.Item label="4 Hours" value="4h" />
                  <Picker.Item label="Whole Day" value="whole_day" />
                </Picker>
              </View>
            </View>

            {/* Slots Loader and No Slots found UI */}
            <View>
              {loadingAvailability ? (
                <View style={styles.loader}>
                  <ActivityIndicator size="small" color="#00FFA3" />
                </View>
              ) : timeSlots.length === 0 ? (
                <View style={{alignItems: 'center', marginVertical: 24}}>
                  <Text style={{color: '#aaa', fontSize: 16}}>
                    <Text>No slots found for this date and duration.</Text>
                  </Text>
                </View>
              ) : (
                <SlotSelector
                  slots={timeSlots.map((slot) => {
                      const isPeak = slot.priceBreakdown && (
                        (slot.priceBreakdown.peakHourAdjustments?.length > 0) ||
                        (slot.priceBreakdown.peakDayAdjustments?.length > 0)
                      );
                    return {
                      start: slot.start,
                      end: slot.end,
                      available: slot.available,
                      status: slot.status as 'available' | 'booked' | 'past',
                      price: slot.price,
                      isPeak,
                    };
                  })}
                  selectedSlot={selectedSlot}
                  onSelectSlot={setSelectedSlot}
                  formatTime={(time: string) => <Text>{formatTime12Hour(time)}</Text>}
                />
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom CTA */}
      {selectedSlot && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.bookButton, !selectedSlot && styles.bookButtonDisabled]}
            disabled={!selectedSlot}
            onPress={handleBookNow}
            activeOpacity={0.8}
          >
            <Text style={styles.bookButtonText}>
              <Text>Book Now – PKR {totalPrice > 0 ? totalPrice.toFixed(0) : '0'}</Text>
            </Text>
          </TouchableOpacity>
        </View>
      )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'transparent',
  },
  headerButton: {
    padding: 8,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00FFA3',
  },
  editButtonText: {
    color: '#00FFA3',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 6,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100, // Space for sticky footer
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageGalleryContainer: {
    height: 300,
    marginBottom: 16,
    position: 'relative',
  },
  sliderImageContainer: {
    width: SCREEN_WIDTH,
    height: 300,
  },
  sliderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a2e',
  },
  staticImageContainer: {
    flexDirection: 'row',
    height: 300,
    paddingHorizontal: 16,
    gap: 8,
  },
  staticImage: {
    flex: 1,
    height: '100%',
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
  },
  paginationContainer: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  paginationDotActive: {
    width: 24,
    backgroundColor: '#00FFA3',
  },
  content: {
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    marginRight: 12,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.3)',
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#00FFA3',
    marginLeft: 4,
  },
  ratingRow: {
    marginBottom: 16,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 6,
  },
  reviewCount: {
    fontSize: 14,
    color: '#999',
    marginLeft: 6,
  },
  newBadgeContainer: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(0, 255, 163, 0.2)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00FFA3',
  },
  newBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#00FFA3',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  metaText: {
    fontSize: 16,
    color: '#999',
    marginLeft: 8,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#999',
    lineHeight: 24,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00FFA3',
  },
  facilitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  facilityTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  facilityText: {
    fontSize: 14,
    color: '#999',
  },
  dateSelector: {
    marginBottom: 16,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 12,
    borderRadius: 8,
  },
  dateText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginLeft: 8,
  },
  slotTypeSelector: {
    marginBottom: 16,
  },
  slotTypeLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  pickerContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    color: '#FFFFFF',
  },
  loader: {
    marginVertical: 16,
    alignItems: 'center',
  },
  slotsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#999',
  },
  slotButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
    minWidth: 100,
    position: 'relative',
  },
  slotButtonAvailable: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.5)',
  },
  slotButtonBooked: {
    backgroundColor: 'rgba(244, 67, 54, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(244, 67, 54, 0.5)',
  },
  slotButtonPast: {
    backgroundColor: 'rgba(158, 158, 158, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(158, 158, 158, 0.5)',
  },
  slotButtonPeak: {
    backgroundColor: 'rgba(255, 152, 0, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 152, 0, 0.5)',
  },
  slotButtonDisabled: {
    opacity: 0.5,
  },
  slotButtonSelected: {
    backgroundColor: '#00FFA3',
    borderColor: '#00FFA3',
  },
  slotBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#F44336',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  slotBadgePast: {
    backgroundColor: '#9E9E9E',
  },
  slotBadgePeak: {
    backgroundColor: '#FF9800',
  },
  slotBadgeText: {
    fontSize: 8,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  slotPrice: {
    fontSize: 10,
    color: '#00FFA3',
    marginTop: 4,
  },
  slotPriceSelected: {
    color: '#000',
  },
  slotText: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  slotTextDisabled: {
    color: '#666',
  },
  slotTextSelected: {
    color: '#000',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 32,
    backgroundColor: 'transparent', // No background, so shows seamless gradient
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  bookButton: {
    backgroundColor: '#00FFA3',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  bookButtonDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    opacity: 0.5,
  },
  bookButtonText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  seeAllText: {
    fontSize: 14,
    color: '#00FFA3',
    fontWeight: '600',
    marginRight: 4,
  },
  reviewsPreview: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  reviewsPreviewText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    marginBottom: 4,
  },
  reviewsPreviewSubtext: {
    fontSize: 14,
    color: '#999',
  },
  noReviewsContainer: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  noReviewsText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 12,
    marginBottom: 4,
  },
  noReviewsSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

