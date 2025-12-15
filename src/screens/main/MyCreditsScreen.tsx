import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { useCredits } from '../../hooks/useCredits';

export default function MyCreditsScreen({ navigation }: any) {
  const {
    adsCredits,
    featuredCredits,
    boostCredits,
    freeAdsRemaining,
    freeAdsResetDate,
    loading,
    refetch,
  } = useCredits();

  // Refresh credits when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const getResetDate = () => {
    if (!freeAdsResetDate) return 'N/A';
    const date = new Date(freeAdsResetDate);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centerContainer} edges={['top', 'bottom']}>
        <ActivityIndicator size="large" color="#00FFA3" />
        <Text style={styles.loadingText}>Loading credits...</Text>
      </SafeAreaView>
    );
  }

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#00FFA3"
              colors={['#00FFA3']}
            />
          }
        >
          {/* Header */}
          <View style={styles.header}>
            <LinearGradient
              colors={['#00FFA3', '#00CFFF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.titleGradient}
            >
              <Text style={styles.title}>My Credits</Text>
            </LinearGradient>
            <Text style={styles.subtitle}>
              Manage your ad credits and boost your listings
            </Text>
          </View>

          {/* Credits Cards */}
          <View style={styles.creditsGrid}>
            {/* Free Ads */}
            <View style={styles.creditCard}>
              <View
                style={[styles.iconContainer, { backgroundColor: '#00FFA320' }]}
              >
                <Text style={styles.iconEmoji}>🆓</Text>
              </View>
              <Text style={[styles.creditValue, { color: '#00FFA3' }]}>
                {freeAdsRemaining} / 2
              </Text>
              <Text style={styles.creditLabel}>Free Ads</Text>
              <Text style={styles.creditSubtext}>
                Resets on {getResetDate()}
              </Text>
            </View>

            {/* Ad Credits */}
            <View style={styles.creditCard}>
              <View
                style={[styles.iconContainer, { backgroundColor: '#00CFFF20' }]}
              >
                <Text style={styles.iconEmoji}>📝</Text>
              </View>
              <Text style={[styles.creditValue, { color: '#00CFFF' }]}>
                {adsCredits}
              </Text>
              <Text style={styles.creditLabel}>Ad Credits</Text>
              <Text style={styles.creditSubtext}>Purchased</Text>
            </View>

            {/* Featured Credits */}
            <View style={styles.creditCard}>
              <View
                style={[styles.iconContainer, { backgroundColor: '#fbbf2420' }]}
              >
                <Text style={styles.iconEmoji}>⭐</Text>
              </View>
              <Text style={styles.creditValue}>{featuredCredits}</Text>
              <Text style={styles.creditLabel}>Featured</Text>
              <Text style={styles.creditSubtext}>Tags</Text>
            </View>

            {/* Boost Credits */}
            <View style={styles.creditCard}>
              <View
                style={[styles.iconContainer, { backgroundColor: '#a855f720' }]}
              >
                <Text style={styles.iconEmoji}>🚀</Text>
              </View>
              <Text style={styles.creditValue}>{boostCredits}</Text>
              <Text style={styles.creditLabel}>Boost</Text>
              <Text style={styles.creditSubtext}>Credits</Text>
            </View>
          </View>

          {/* Info Cards */}
          <View style={styles.infoSection}>
            {/* Featured Info */}
            <View style={styles.infoCard}>
              <View style={styles.infoHeader}>
                <Text style={styles.infoIcon}>⭐</Text>
                <Text style={styles.infoTitle}>Featured Ads</Text>
              </View>
              <Text style={styles.infoText}>
                Featured ads appear at the top of listings, giving you maximum
                visibility. Use a featured credit to feature any of your ads.
              </Text>
              <View style={styles.infoList}>
                <Text style={styles.infoListItem}>
                  • Appears at the top of search results
                </Text>
                <Text style={styles.infoListItem}>
                  • Permanent until manually removed
                </Text>
                <Text style={styles.infoListItem}>
                  • Increases visibility and engagement
                </Text>
              </View>
            </View>

            {/* Boost Info */}
            <View style={styles.infoCard}>
              <View style={styles.infoHeader}>
                <Text style={styles.infoIcon}>🚀</Text>
                <Text style={styles.infoTitle}>Boosted Ads</Text>
              </View>
              <Text style={styles.infoText}>
                Boost your ad to the top of listings for 24 hours. Perfect for
                time-sensitive promotions or new listings.
              </Text>
              <View style={styles.infoList}>
                <Text style={styles.infoListItem}>
                  • Pushes ad to top for 24 hours
                </Text>
                <Text style={styles.infoListItem}>
                  • Great for new listings
                </Text>
                <Text style={styles.infoListItem}>
                  • Increases views and responses
                </Text>
              </View>
            </View>
          </View>

          {/* CTA */}
          <TouchableOpacity
            onPress={() => navigation.navigate('Packages')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#00FFA3', '#00CFFF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.buyButton}
            >
              <Text style={styles.buyButtonText}>Buy More Credits</Text>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  safeArea: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: '#fff',
    marginTop: 12,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  titleGradient: {
    paddingHorizontal: 2,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 16,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#000',
    paddingLeft: 24,
    paddingRight: 24,
  },
  subtitle: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  creditsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  creditCard: {
    width: '48%',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconEmoji: {
    fontSize: 24,
  },
  creditValue: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  creditLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  creditSubtext: {
    fontSize: 12,
    color: '#999',
  },
  infoSection: {
    gap: 16,
    marginBottom: 24,
  },
  infoCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  infoText: {
    fontSize: 14,
    color: '#999',
    marginBottom: 12,
    lineHeight: 20,
  },
  infoList: {
    gap: 8,
  },
  infoListItem: {
    fontSize: 14,
    color: '#999',
    lineHeight: 20,
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    padding: 1,
    gap: 8,
    height: 40,
  },
  buyButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '600',
  },
});
