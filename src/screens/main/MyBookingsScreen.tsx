// path: SportsHub/src/screens/main/MyBookingsScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { bookingsAPI, Booking } from '../../api/bookings';
import Toast from 'react-native-toast-message';
import { formatTimeRange12Hour } from '../../utils/timeFormat';

interface MyBookingsScreenProps {
  navigation: any;
}

export default function MyBookingsScreen({ navigation }: MyBookingsScreenProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<string | undefined>(undefined);

  useEffect(() => {
    loadBookings();
  }, [filter]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const response = await bookingsAPI.getMyBookings(filter);
      if (response.success) {
        setBookings(response.data || []);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to load bookings',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to load bookings',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadBookings();
  };

  const handleCancelBooking = async (bookingId: string) => {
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
        loadBookings();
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
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return '#4CAF50';
      case 'pending_payment':
        return '#FF9800';
      case 'cancelled':
        return '#F44336';
      case 'completed':
        return '#2196F3';
      default:
        return '#666';
    }
  };

  const renderBookingCard = ({ item }: { item: Booking }) => (
    <TouchableOpacity
      style={styles.bookingCard}
      onPress={() => navigation.navigate('BookingDetail', { bookingId: item._id })}
    >
      <View style={styles.bookingHeader}>
        <Text style={styles.groundName}>
          {item.ground?.name || 'Ground'}
        </Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) },
          ]}
        >
          <Text style={styles.statusText}>
            {item.status.replace('_', ' ').toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.bookingDetails}>
        <View style={styles.detailRow}>
          <Icon name="calendar-outline" size={16} color="#999" />
          <Text style={styles.detailText}>
            {new Date(item.date).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="time-outline" size={16} color="#999" />
          <Text style={styles.detailText}>
            {formatTimeRange12Hour(item.startTime, item.endTime)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="cash-outline" size={16} color="#999" />
          <Text style={styles.detailText}>PKR {item.totalAmount}</Text>
        </View>
      </View>

      {item.status === 'pending_payment' && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('BookingFlow', { bookingId: item._id })}
        >
          <Text style={styles.actionButtonText}>Upload Payment Proof</Text>
        </TouchableOpacity>
      )}

      {item.status === 'confirmed' && (
        <TouchableOpacity
          style={[styles.actionButton, styles.cancelButton]}
          onPress={() => handleCancelBooking(item._id)}
        >
          <Text style={styles.cancelButtonText}>Cancel Booking</Text>
        </TouchableOpacity>
      )}
      {item.status === 'completed' && item.attended && (
        <TouchableOpacity
          style={[styles.actionButton, styles.reviewButton]}
          onPress={() => navigation.navigate('BookingDetail', { bookingId: item._id })}
        >
          <Icon name="star" size={16} color="#FFD700" style={{ marginRight: 8 }} />
          <Text style={styles.reviewButtonText}>Write Review</Text>
        </TouchableOpacity>
      )}
      {item.status === 'completed' && !item.attended && (
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Waiting for owner to mark as attended
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          {/* <View style={styles.headerTop}> */}
            {/* <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Icon name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity> */}
            {/* <Text style={styles.headerTitle}>My Bookings</Text> */}
            {/* <View style={styles.backButton} /> */}
          {/* </View> */}
          <View style={styles.filterContainer}>
            <TouchableOpacity
              style={[styles.filterButton, !filter && styles.filterButtonActive]}
              onPress={() => setFilter(undefined)}
            >
              <Text
                style={[
                  styles.filterText,
                  !filter && styles.filterTextActive,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filter === 'pending_payment' && styles.filterButtonActive,
              ]}
              onPress={() => setFilter('pending_payment')}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === 'pending_payment' && styles.filterTextActive,
                ]}
              >
                Pending
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filter === 'confirmed' && styles.filterButtonActive,
              ]}
              onPress={() => setFilter('confirmed')}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === 'confirmed' && styles.filterTextActive,
                ]}
              >
                Confirmed
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {
          loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#00FFA3" />
            </View>
          ) : (
            <FlatList
              data={bookings}
              renderItem={renderBookingCard}
              keyExtractor={(item) => item._id}
              contentContainerStyle={styles.listContent}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Icon name="calendar-outline" size={64} color="#666" />
                  <Text style={styles.emptyText}>No bookings found</Text>
                </View>
              }
            />
          )
        }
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
    backgroundColor: 'transparent',
    // Remove top padding by making paddingTop: 0,
    padding: 16,
    paddingTop: 0,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  filterContainer: {
    flexDirection: 'row',
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#00FFA3',
  },
  filterText: {
    fontSize: 14,
    color: '#999',
  },
  filterTextActive: {
    color: '#000',
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookingCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  groundName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  bookingDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    fontSize: 14,
    color: '#999',
    marginLeft: 8,
  },
  actionButton: {
    backgroundColor: '#00FFA3',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  actionButtonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderWidth: 1,
    borderColor: '#F44336',
  },
  cancelButtonText: {
    color: '#F44336',
    fontSize: 14,
    fontWeight: '600',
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
    fontSize: 14,
    fontWeight: '600',
  },
  infoBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginTop: 8,
  },
  infoText: {
    color: '#999',
    fontSize: 12,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 16,
  },
});
