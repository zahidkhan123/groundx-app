import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import Toast from 'react-native-toast-message';
import api from '../../services/api';
import { ProfileHeaderCard } from '../../components/profile/ProfileHeaderCard';
import { ProfileMenuItem } from '../../components/profile/ProfileMenuItem';

const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // Refresh reviews if needed in the future
    setRefreshing(false);
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            setLoading(true);
            
            // Call logout from context - this handles API call, storage clearing, and state update
            // RootNavigator will automatically switch to AuthStack when isAuthenticated becomes false
            await logout();
            
            Toast.show({
              type: 'success',
              text1: 'Logged out',
              text2: 'You have been logged out successfully',
            });
          } catch (error) {
            console.error('Logout error:', error);
            Toast.show({
              type: 'error',
              text1: 'Error',
              text2: 'Failed to logout. Please try again.',
            });
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone and will delete all your listings and data.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await api.delete(`/users/${user._id}`);
              if (response.data.success) {
                Toast.show({
                  type: 'success',
                  text1: 'Account Deleted',
                  text2: 'Your account has been deleted successfully',
                });
                await logout();
              }
            } catch (error) {
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2:
                  error.response?.data?.message || 'Failed to delete account',
              });
            }
          },
        },
      ],
    );
  };

  const getMemberSince = () => {
    if (!user?.createdAt) return 'Recently joined';
    const date = new Date(user.createdAt);
    return `Member since ${date.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    })}`;
  };

  const getInitials = () => {
    if (user?.fullName) {
      const names = user.fullName.split(' ');
      return names
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    if (user?.name) {
      return user.name.charAt(0).toUpperCase();
    }
    return 'U';
  };

  // Show loading state if user is not loaded
  if (!user) {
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
      {/* <SafeAreaView style={styles.safeArea} edges={['top']}> */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Header Section */}
          <ProfileHeaderCard
            user={user}
            onEditPress={() => navigation.navigate('EditProfile')}
            getInitials={getInitials}
            getMemberSince={getMemberSince}
          />

          {/* Menu Items */}
          <View style={styles.menu}>
            {/* Favorites - Player only */}
            {user?.role !== 'ground_owner' && (
              <ProfileMenuItem
                icon="heart-outline"
                label="Favorites"
                onPress={() => navigation.navigate('MyFavorites')}
              />
            )}

            {/* Reviews - Different for Player vs Owner */}
            {user?.role === 'ground_owner' ? (
              <ProfileMenuItem
                icon="star-outline"
                label="Reviews"
                onPress={() => navigation.navigate('OwnerReviews')}
              />
            ) : (
              <ProfileMenuItem
                icon="star-outline"
                label="Reviews"
                onPress={() => navigation.navigate('UserReviews')}
              />
            )}

            {/* Player-only menu items */}
            {user?.role !== 'ground_owner' && (
              <ProfileMenuItem
                icon="construct-outline"
                label="Build New Ground"
                  onPress={() => navigation.navigate('BuildNewGroundFlow')}
              />
            )}

            {/* Settings */}
            <ProfileMenuItem
              icon="settings-outline"
              label="Settings"
              onPress={() => navigation.navigate('AppSettings')}
            />

            {/* Feedback */}
            <ProfileMenuItem
              icon="star-outline"
              label="Rate App"
              onPress={() => navigation.navigate('Feedback')}
            />

            {/* Help/Feedback */}
            <ProfileMenuItem
              icon="help-circle-outline"
              label="Help / Feedback"
              onPress={() => navigation.navigate('HelpFeedback')}
            />

            {/* Logout and Delete with spacing */}
            <View style={styles.logoutDeleteWrapper}>
              <TouchableOpacity
                style={[styles.logoutButton, loading && styles.logoutButtonDisabled]}
                onPress={handleLogout}
                disabled={loading}
                activeOpacity={0.7}
              >
                {loading ? (
                  <ActivityIndicator color="#FF3B30" size="small" />
                ) : (
                  <Text style={styles.logoutText}>Logout</Text>
                )}
              </TouchableOpacity>

              <View style={{ height: 12 }} />

              <ProfileMenuItem
                icon="trash-outline"
                label="Delete Account"
                onPress={handleDeleteAccount}
                variant="danger"
                showArrow={false}
              />
            </View>
          </View>
        </ScrollView>
      {/* </SafeAreaView> */}
    </LinearGradient>
  );
};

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
  listingContent: {
    flex: 1,
  },
  listingInfo: {
    flex: 1,
  },
  editButton: {
    padding: 8,
    marginLeft: 12,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#00FFA3',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#00FFA3',
  },
  content: {
    padding: 20,
    minHeight: 200,
  },
  listingsContainer: {
    gap: 12,
  },
  listingCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  boostedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  boostedText: {
    fontSize: 10,
    color: '#FF6B6B',
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  boostButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.3)',
  },
  listingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  listingType: {
    fontSize: 14,
    color: '#999',
    marginBottom: 4,
  },
  listingStatus: {
    fontSize: 12,
    color: '#00FFA3',
    textTransform: 'capitalize',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#00FFA3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#0D0D0D',
    fontWeight: '600',
    fontSize: 14,
  },
  menu: {
    padding: 20,
    paddingTop: 0,
  },
  logoutDeleteWrapper: {
    marginTop: 10,
    marginBottom: 10,
  },
  logoutButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.2)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.5)',
    minHeight: 50,
  },
  logoutButtonDisabled: {
    opacity: 0.5,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF3B30',
  },
  deleteAccountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  deleteAccountText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
    marginLeft: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ProfileScreen;
