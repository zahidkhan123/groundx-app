// path: Playlio/src/screens/main/OwnerDashboardScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { groundsAPI } from '../../api/grounds';
import { bookingsAPI } from '../../api/bookings';
import Toast from 'react-native-toast-message';
import { useTabBarVisibility } from '../../context/TabBarVisibilityContext';

interface OwnerDashboardScreenProps {
  navigation: any;
}

export default function OwnerDashboardScreen({
  navigation,
}: OwnerDashboardScreenProps) {
  const { setIsVisible } = useTabBarVisibility();
  const scrollViewRef = useRef<ScrollView>(null);
  const lastScrollY = useRef(0);
  const [stats, setStats] = useState({
    totalGrounds: 0,
    pendingGrounds: 0,
    totalBookings: 0,
    pendingBookings: 0,
  });
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboard();
    // Show tab bar when component mounts
    if (setIsVisible) {
      setIsVisible(true);
    }
    
    // Cleanup: show tab bar when leaving screen
    return () => {
      if (setIsVisible) {
        setIsVisible(true);
      }
    };
  }, [setIsVisible]);

  const handleScroll = (event: any) => {
    const currentScrollY = event.nativeEvent.contentOffset.y;
    const scrollDifference = currentScrollY - lastScrollY.current;
    
    // Hide tab bar when scrolling down, show when scrolling up
    if (setIsVisible) {
      if (scrollDifference > 5 && currentScrollY > 50) {
        // Scrolling down - hide tab bar
        setIsVisible(false);
      } else if (scrollDifference < -5) {
        // Scrolling up - show tab bar
        setIsVisible(true);
      }
    }
    
    lastScrollY.current = currentScrollY;
  };

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [groundsResponse, bookingsResponse] = await Promise.all([
        groundsAPI.getMyGrounds(),
        bookingsAPI.getOwnerBookings(),
      ]);

      if (groundsResponse.success) {
        const grounds = groundsResponse.data.grounds || [];
        setStats((prev) => ({
          ...prev,
          totalGrounds: grounds.length,
          pendingGrounds: grounds.filter((g: any) => g.status === 'pending').length,
        }));
      }

      if (bookingsResponse.success) {
        const bookings = bookingsResponse.data || [];
        setRecentBookings(bookings.slice(0, 5));
        setStats((prev) => ({
          ...prev,
          totalBookings: bookings.length,
          pendingBookings: bookings.filter(
            (b: any) => b.status === 'pending_payment' || b.status === 'confirmed'
          ).length,
        }));
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to load dashboard',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboard();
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

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      {/* <SafeAreaView style={styles.safeArea}> */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00FFA3" />
          }
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Owner Dashboard</Text>
          </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Icon name="football-outline" size={32} color="#00FFA3" />
            <Text style={styles.statValue}>{stats.totalGrounds}</Text>
            <Text style={styles.statLabel}>Total Grounds</Text>
          </View>
          <View style={styles.statCard}>
            <Icon name="time-outline" size={32} color="#00CFFF" />
            <Text style={styles.statValue}>{stats.pendingGrounds}</Text>
            <Text style={styles.statLabel}>Pending Approval</Text>
          </View>
          <View style={styles.statCard}>
            <Icon name="calendar-outline" size={32} color="#00FFA3" />
            <Text style={styles.statValue}>{stats.totalBookings}</Text>
            <Text style={styles.statLabel}>Total Bookings</Text>
          </View>
          <View style={styles.statCard}>
            <Icon name="notifications-outline" size={32} color="#00CFFF" />
            <Text style={styles.statValue}>{stats.pendingBookings}</Text>
            <Text style={styles.statLabel}>Pending Actions</Text>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('CreateGround')}
          >
            <Icon name="add-circle-outline" size={24} color="#00FFA3" />
            <Text style={styles.actionButtonText}>Add New Ground</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('OwnerGrounds')}
          >
            <Icon name="list-outline" size={24} color="#00FFA3" />
            <Text style={styles.actionButtonText}>Manage Grounds</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('OwnerBookingsScreen')}
          >
            <Icon name="calendar-outline" size={24} color="#00FFA3" />
            <Text style={styles.actionButtonText}>View Bookings</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('PlanOverview')}
          >
            <Icon name="card-outline" size={24} color="#00FFA3" />
            <Text style={styles.actionButtonText}>My Plan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Earnings')}
          >
            <Icon name="cash-outline" size={24} color="#00FFA3" />
            <Text style={styles.actionButtonText}>Earnings</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AnalyticsDashboard')}
          >
            <Icon name="analytics-outline" size={24} color="#00FFA3" />
            <Text style={styles.actionButtonText}>Analytics</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Bookings</Text>
          {recentBookings.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No recent bookings</Text>
            </View>
          ) : (
            recentBookings.map((booking) => (
              <TouchableOpacity
                key={booking._id}
                style={styles.bookingItem}
                onPress={() =>
                  navigation.navigate('BookingDetail', { bookingId: booking._id })
                }
              >
                <View style={styles.bookingItemContent}>
                  <Text style={styles.bookingItemTitle}>
                    {booking.ground?.name || 'Ground'}
                  </Text>
                  <Text style={styles.bookingItemDate}>
                    {new Date(booking.date).toLocaleDateString()} •{' '}
                    {booking.startTime} - {booking.endTime}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor:
                        booking.status === 'confirmed'
                          ? '#4CAF50'
                          : booking.status === 'pending_payment'
                          ? '#FF9800'
                          : '#666',
                    },
                  ]}
                >
                  <Text style={styles.statusText}>
                    {booking.status.replace('_', ' ').toUpperCase()}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
        </ScrollView>
      {/* </SafeAreaView> */}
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
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
    textAlign: 'center',
  },
  actionsContainer: {
    padding: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  actionButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginLeft: 12,
    fontWeight: '600',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  bookingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  bookingItemContent: {
    flex: 1,
  },
  bookingItemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  bookingItemDate: {
    fontSize: 14,
    color: '#999',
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
});

