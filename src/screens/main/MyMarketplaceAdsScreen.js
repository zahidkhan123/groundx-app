import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import { marketplaceService } from '../../services/marketplaceService';
import Toast from 'react-native-toast-message';
import MarketplaceListingCard from '../../components/MarketplaceListingCard';

const MyMarketplaceAdsScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('active');
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadAds();
    }, [activeTab]),
  );

  const loadAds = async () => {
    try {
      setLoading(true);
      const status = activeTab === 'active' ? 'active' : activeTab === 'sold' ? 'sold' : 'expired';
      const response = await marketplaceService.getMyAds(status);
      if (response.success) {
        const allAds = response.data || [];
        // Filter by status on frontend as well (in case API doesn't filter properly)
        const filteredAds = allAds.filter(ad => ad.status === status);
        setAds(filteredAds);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load your ads',
        });
      }
    } catch (error) {
      console.error('Error loading ads:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load your ads',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadAds();
  };

  const handleDelete = (ad) => {
    Alert.alert(
      'Delete Ad',
      'Are you sure you want to delete this ad? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await marketplaceService.deleteAd(ad._id);
              if (response.success) {
                Toast.show({
                  type: 'success',
                  text1: 'Success',
                  text2: 'Ad deleted successfully',
                });
                loadAds();
              }
            } catch (error) {
              console.error('Error deleting ad:', error);
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Failed to delete ad',
              });
            }
          },
        },
      ],
    );
  };

  const handleEdit = (ad) => {
    navigation.navigate('EditMarketplaceAd', { adId: ad._id });
  };

  const handleAdPress = (ad) => {
    navigation.navigate('MarketplaceAdDetails', { adId: ad._id });
  };

  const renderTab = (tab, label, count) => {
    const isActive = activeTab === tab;
    return (
      <TouchableOpacity
        style={[styles.tab, isActive && styles.tabActive]}
        onPress={() => setActiveTab(tab)}
      >
        <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
          {label}
        </Text>
        {count > 0 && (
          <View style={[styles.tabBadge, isActive && styles.tabBadgeActive]}>
            <Text style={[styles.tabBadgeText, isActive && styles.tabBadgeTextActive]}>
              {count}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderAd = ({ item }) => (
    <View style={styles.adCard}>
      <MarketplaceListingCard
        ad={item}
        onPress={() => handleAdPress(item)}
      />
      <View style={styles.adActions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => handleEdit(item)}
        >
          <Ionicons name="pencil" size={18} color="#00FFA3" />
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item)}
        >
          <Ionicons name="trash-outline" size={18} color="#FF3B30" />
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.adStats}>
        <View style={styles.stat}>
          <Ionicons name="eye-outline" size={14} color="#999" />
          <Text style={styles.statText}>{item.viewsCount || 0} views</Text>
        </View>
        <View style={styles.stat}>
          <Ionicons name="heart-outline" size={14} color="#999" />
          <Text style={styles.statText}>{item.wishlistCount || 0} wishlists</Text>
        </View>
      </View>
    </View>
  );

  // Load counts separately to show accurate numbers
  const [counts, setCounts] = useState({ active: 0, sold: 0, expired: 0 });

  useEffect(() => {
    const loadCounts = async () => {
      try {
        const [activeRes, soldRes, expiredRes] = await Promise.all([
          marketplaceService.getMyAds('active'),
          marketplaceService.getMyAds('sold'),
          marketplaceService.getMyAds('expired'),
        ]);
        setCounts({
          active: activeRes.success ? (activeRes.data || []).length : 0,
          sold: soldRes.success ? (soldRes.data || []).length : 0,
          expired: expiredRes.success ? (expiredRes.data || []).length : 0,
        });
      } catch (error) {
        console.error('Error loading counts:', error);
      }
    };
    loadCounts();
  }, []);

  const activeCount = counts.active;
  const soldCount = counts.sold;
  const expiredCount = counts.expired;

  if (loading && !refreshing) {
    return (
      <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Ads</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('CreateMarketplaceAd')}
          >
            <Ionicons name="add-circle" size={28} color="#00FFA3" />
          </TouchableOpacity>
        </View>

        <View style={styles.tabsContainer}>
          {renderTab('active', 'Active', activeCount)}
          {renderTab('sold', 'Sold', soldCount)}
          {renderTab('expired', 'Expired', expiredCount)}
        </View>

        <FlatList
          data={ads}
          renderItem={renderAd}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#00FFA3"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="document-outline" size={64} color="#666" />
              <Text style={styles.emptyText}>
                No {activeTab} ads found
              </Text>
              <Text style={styles.emptySubtext}>
                {activeTab === 'active'
                  ? 'Create your first ad to get started!'
                  : `You don't have any ${activeTab} ads yet.`}
              </Text>
              {activeTab === 'active' && (
                <TouchableOpacity
                  style={styles.createButton}
                  onPress={() => navigation.navigate('CreateMarketplaceAd')}
                >
                  <LinearGradient
                    colors={['#00FFA3', '#00CFFF']}
                    style={styles.createButtonGradient}
                  >
                    <Text style={styles.createButtonText}>Create Ad</Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  tabActive: {
    backgroundColor: 'rgba(0, 255, 163, 0.2)',
    borderWidth: 1,
    borderColor: '#00FFA3',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
  },
  tabTextActive: {
    color: '#00FFA3',
  },
  tabBadge: {
    marginLeft: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  tabBadgeActive: {
    backgroundColor: '#00FFA3',
  },
  tabBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  tabBadgeTextActive: {
    color: '#0D0D0D',
  },
  listContent: {
    padding: 16,
    paddingBottom: 20,
  },
  adCard: {
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  adActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.3)',
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00FFA3',
    marginLeft: 6,
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF3B30',
    marginLeft: 6,
  },
  adStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    color: '#999',
    marginLeft: 6,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 24,
  },
  createButton: {
    borderRadius: 12,
    overflow: 'hidden',
    width: '100%',
    maxWidth: 200,
  },
  createButtonGradient: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0D0D0D',
  },
});

export default MyMarketplaceAdsScreen;

