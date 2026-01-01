import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';

import { bookingsAPI, Booking } from '../../api/bookings';
import { formatTimeRange12Hour } from '../../utils/timeFormat';

type TabType = 'upcoming' | 'past';

// Booking status prettier mapping
const bookingStatusDisplay: Record<string, { label: string; color: string; icon: string }> = {
  pending_payment: { label: 'Pending Payment', color: '#FFA726', icon: 'time-outline' },
  pending_confirmation: { label: 'Pending Confirmation', color: '#29B6F6', icon: 'alert-circle-outline' },
  confirmed: { label: 'Confirmed', color: '#4CAF50', icon: 'checkmark-circle-outline' },
  cancelled: { label: 'Cancelled', color: '#F44336', icon: 'close-circle-outline' },
  completed: { label: 'Completed', color: '#8E24AA', icon: 'medal-outline' },
  refunded: { label: 'Refunded', color: '#009688', icon: 'cash-outline' },
  rejected: { label: 'Rejected', color: '#D84315', icon: 'close-outline' },
};

export default function MyBookingsScreen({ navigation }: any) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('upcoming');
  const [tabContainerWidth, setTabContainerWidth] = useState(0);

  const tabIndicatorPosition = useRef(new Animated.Value(0)).current;

  // 🔐 prevents stale API responses
  const requestIdRef = useRef(0);

  /* ===================== FETCH BOOKINGS (SAFE) ===================== */
  const loadBookings = useCallback(
    async (tab: TabType, showLoader = true) => {
      const requestId = ++requestIdRef.current;

      try {
        if (showLoader) setLoading(true);

        const response = await bookingsAPI.getMyBookings(undefined, tab);

        // 🔥 ignore outdated responses
        if (requestId !== requestIdRef.current) return;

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
        if (requestId !== requestIdRef.current) return;

        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: error.message || 'Failed to load bookings',
        });
      } finally {
        if (requestId === requestIdRef.current) {
          if (showLoader) setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  /* ===================== TAB CHANGE ===================== */
  useEffect(() => {
    loadBookings(activeTab, true);
  }, [activeTab, loadBookings]);

  /* ===================== TAB INDICATOR ===================== */
  useEffect(() => {
    if (!tabContainerWidth) return;

    Animated.spring(tabIndicatorPosition, {
      toValue: activeTab === 'upcoming' ? 0 : tabContainerWidth / 2,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  }, [activeTab, tabContainerWidth, tabIndicatorPosition]);

  /* ===================== SORT ===================== */
  const sortedBookings = useMemo(() => {
    return [...bookings].sort((a, b) => {
      const aTime = new Date(`${a.date} ${a.startTime}`).getTime();
      const bTime = new Date(`${b.date} ${b.startTime}`).getTime();

      return activeTab === 'upcoming'
        ? aTime - bTime
        : bTime - aTime;
    });
  }, [bookings, activeTab]);

  /* ===================== REFRESH ===================== */
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadBookings(activeTab, false);
  }, [activeTab, loadBookings]);

  /* ===================== CARD ===================== */
  const renderBookingCard = ({ item }: { item: Booking }) => {
    const isUpcoming = activeTab === 'upcoming';
    const statusMeta =
      bookingStatusDisplay[item.status] ||
      { label: item.status, color: '#aaa', icon: 'help-circle-outline' };

    return (
      <TouchableOpacity
        style={styles.bookingCard}
        onPress={() =>
          navigation.navigate('BookingDetail', { bookingId: item._id })
        }
      >
        {/* Ground Name & Status Row - FLEX */}
        <View style={styles.groundAndStatusRow}>
          <Text style={styles.groundName}>
            {item.groundId?.name || 'Ground'}
          </Text>
          <View style={styles.statusContainer}>
            <Icon name={statusMeta.icon} size={18} style={styles.iconRow} />
            <Text style={[styles.statusText, { color: statusMeta.color }]}>
              {statusMeta.label}
            </Text>
          </View>
        </View>

        {/* Date Row */}
        <View style={styles.row}>
          <Icon name="calendar-outline" size={18} color="#00FFA3" style={styles.iconRow} />
          <Text style={styles.rowText}>
            {new Date(item.date).toDateString()}
          </Text>
        </View>

        {/* Time Row */}
        <View style={styles.row}>
          <Icon name="time-outline" size={18} color="#00CFFF" style={styles.iconRow} />
          <Text style={styles.rowText}>
            {formatTimeRange12Hour(item.startTime, item.endTime)}
          </Text>
        </View>

        {/* Price Row */}
        <View style={styles.row}>
          <Icon name="cash-outline" size={18} color="#FFD700" style={styles.iconRow} />
          <Text style={styles.rowText}>
            {item.totalAmount ? `PKR ${item.totalAmount.toLocaleString()}` : '-'}
          </Text>
        </View>

        {/* Cancel Button */}
        {isUpcoming && item.status === 'confirmed' && (
          <TouchableOpacity style={styles.cancelButton}>
            <Text style={styles.cancelButtonText}>Cancel Booking</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  /* ===================== UI ===================== */
  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      {/* TABS */}
      <View style={styles.header}>
        <View
          style={styles.tabContainer}
          onLayout={(e) =>
            setTabContainerWidth(e.nativeEvent.layout.width)
          }
        >
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'upcoming' && styles.activeTab, // add background color for active tab
            ]}
            onPress={() => setActiveTab('upcoming')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'upcoming' && styles.tabTextActive,
              ]}
            >
              Upcoming
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'past' && styles.activeTab, // add background color for active tab
            ]}
            onPress={() => setActiveTab('past')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'past' && styles.tabTextActive,
              ]}
            >
              Past
            </Text>
          </TouchableOpacity>

          {/* <Animated.View
            style={[
              styles.tabIndicator,
              {
                width: tabContainerWidth / 2 - 8,
                transform: [{ translateX: tabIndicatorPosition }],
              },
            ]}
          /> */}
        </View>
      </View>

      {/* LIST */}
      {loading ? (
        <ActivityIndicator size="large" color="#00FFA3" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          key={activeTab}
          data={sortedBookings}
          renderItem={renderBookingCard}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#00FFA3"
            />
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No {activeTab === 'upcoming' ? 'upcoming' : 'past'} bookings
            </Text>
          }
          contentContainerStyle={{ padding: 16 }}
        />
      )}
    </LinearGradient>
  );
}

/* ===================== STYLES ===================== */
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 8 },
  tabContainer: {
    flexDirection: 'row',
    // backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 12,
    position: 'relative',
  },
  tab: { flex: 1, padding: 8, alignItems: 'center', borderRadius: 8 },
  activeTab: {
    backgroundColor: '#00FFA3', // highlight background for active tab
    borderRadius: 12,
    padding: 12,
  },
  tabText: { color: '#FFFFFF', fontWeight: '600' },
  tabTextActive: { color: '#000000' }, // set text color black for active tab
  tabIndicator: {
    position: 'absolute',
    // top: 4,
    bottom: 4,
    // left: 4,
    backgroundColor: '#00FFA3',
    borderRadius: 12,
    padding: 12,
    zIndex: -1, // place indicator beneath tab buttons if needed
  },
  bookingCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  groundAndStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  groundName: { color: '#fff', fontWeight: '700', fontSize: 16 },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  iconRow: {
    marginRight: 8,
  },
  statusText: {
    fontWeight: '600',
    fontSize: 14,
    // color comes from statusMeta
  },
  rowText: {
    color: '#aaa',
    fontSize: 14,
  },
  detailText: { color: '#aaa', marginTop: 4 },
  cancelButton: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#F44336',
    padding: 10,
    borderRadius: 8,
  },
  cancelButtonText: { color: '#F44336', textAlign: 'center' },
  emptyText: {
    textAlign: 'center',
    color: '#aaa',
    marginTop: 80,
  },
});
