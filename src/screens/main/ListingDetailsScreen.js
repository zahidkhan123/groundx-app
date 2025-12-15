import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  SafeAreaView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
// Removed SkeletonPlaceholder import
import { api } from '../../services/api';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTabBarVisibility } from '../../context/TabBarVisibilityContext';
import { useFocusEffect } from '@react-navigation/native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ListingDetailsScreen = ({ route, navigation }) => {
  const { listingId } = route.params;
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { setIsVisible } = useTabBarVisibility();

  useFocusEffect(
    useCallback(() => {
      setIsVisible(false);
      return () => {
        setIsVisible(true);
      };
    }, [setIsVisible]),
  );

  useEffect(() => {
    loadListing();
  }, [listingId]);

  const loadListing = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/listings/${listingId}`);
      setListing(response.data.data);

      // Increment views
      await api.patch(`/listings/${listingId}/views`);
    } catch (error) {
      console.error('Error loading listing:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadListing();
    setRefreshing(false);
  };

  const formatDate = dateString => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const renderDetailRow = (icon, label, value, isArray = false) => {
    if (!value || (isArray && (!Array.isArray(value) || value.length === 0))) {
      return null;
    }

    const displayValue = isArray
      ? Array.isArray(value)
        ? value.join(', ')
        : value
      : value;

    return (
      <View style={styles.detailRow}>
        <View style={styles.detailIconContainer}>
          <Ionicons name={icon} size={20} color="#00FFA3" />
        </View>
        <View style={styles.detailContent}>
          <Text style={styles.detailLabel}>{label}</Text>
          <Text style={styles.detailValue}>{displayValue}</Text>
        </View>
      </View>
    );
  };

  const renderPlayerDetails = data => {
    if (!data) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Player Details</Text>
        {renderDetailRow('people-outline', 'Team Name', data.teamName)}
        {renderDetailRow('person-outline', 'Level', data.level)}
        {renderDetailRow('location-outline', 'Region', data.region)}
        {renderDetailRow('trophy-outline', 'Personal Best', data.personalBest)}
        {renderDetailRow('list-outline', 'Event Type', data.eventType, true)}
        {renderDetailRow(
          'football-outline',
          'Playing Position',
          data.playingPosition,
        )}
        {renderDetailRow('hand-left-outline', 'Stick Side', data.stickSide)}
        {renderDetailRow('body-outline', 'Position', data.position)}
        {renderDetailRow(
          'baseball-outline',
          'Batting Style',
          data.battingStyle,
        )}
        {renderDetailRow(
          'baseball-outline',
          'Bowling Style',
          data.bowlingStyle,
        )}
      </View>
    );
  };

  const renderCoachDetails = data => {
    if (!data) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Coach Details</Text>
        {renderDetailRow('person-outline', 'Name', data.name)}
        {renderDetailRow(
          'school-outline',
          'Coaching Type',
          data.coachingType,
          true,
        )}
        {renderDetailRow(
          'time-outline',
          'Experience',
          data.experience ? `${data.experience} years` : null,
        )}
        {renderDetailRow(
          'ribbon-outline',
          'Certifications',
          data.certifications,
        )}
        {renderDetailRow(
          'calendar-outline',
          'Available Days',
          data.availableDays,
        )}
        {renderDetailRow(
          'time-outline',
          'Available Timings',
          data.availableTimings,
        )}
        {renderDetailRow('location-outline', 'City', data.city)}
        {renderDetailRow('location-outline', 'Area', data.area)}
        {renderDetailRow('briefcase-outline', 'Service Type', data.serviceType)}
        {renderDetailRow(
          'cash-outline',
          'Rate Per Session',
          data.ratePerSession
            ? `${data.pricing?.currency || 'USD'} ${data.ratePerSession}`
            : null,
        )}
        {renderDetailRow(
          'cash-outline',
          'Rate Per Month',
          data.ratePerMonth
            ? `${data.pricing?.currency || 'USD'} ${data.ratePerMonth}`
            : null,
        )}
        {renderDetailRow('call-outline', 'Contact Method', data.contactMethod)}
        {data.notifyForRelevantPost !== undefined && (
          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Ionicons
                name="notifications-outline"
                size={20}
                color="#00FFA3"
              />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Notify for Relevant Posts</Text>
              <Text style={styles.detailValue}>
                {data.notifyForRelevantPost ? 'Yes' : 'No'}
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderTeamDetails = data => {
    if (!data) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Team Details</Text>
        {renderDetailRow('people-outline', 'Team Name', data.teamName)}
        {renderDetailRow(
          'location-outline',
          'Location',
          data.location || data.region,
        )}
        {renderDetailRow('calendar-outline', 'Match Date', data.matchDate)}
        {renderDetailRow(
          'person-outline',
          'Looking For',
          data.lookingForPosition || data.position,
        )}
      </View>
    );
  };

  const renderTournamentDetails = data => {
    if (!data) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tournament Details</Text>
        {renderDetailRow(
          'trophy-outline',
          'Tournament Name',
          data.tournamentName || data.name,
        )}
        {renderDetailRow('calendar-outline', 'Start Date', data.startDate)}
        {renderDetailRow('calendar-outline', 'End Date', data.endDate)}
        {renderDetailRow('calendar-outline', 'Playing Days', data.playingDays)}
      </View>
    );
  };

  const renderGroundDetails = data => {
    if (!data) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ground Details</Text>
        {renderDetailRow(
          'location-outline',
          'Ground Name',
          data.groundName || data.name,
        )}
        {renderDetailRow('location-outline', 'Address', data.address)}
        {renderDetailRow('calendar-outline', 'Booking Date', data.bookingDate)}
        {renderDetailRow('cash-outline', 'Price', data.price)}
      </View>
    );
  };

  const renderSpecificDetails = () => {
    if (!listing || !listing.data) return null;

    const { listingType, data } = listing;

    switch (listingType) {
      case 'player':
        return renderPlayerDetails(data);
      case 'coach':
        return renderCoachDetails(data);
      case 'team':
        return renderTeamDetails(data);
      case 'tournament':
        return renderTournamentDetails(data);
      case 'ground':
        return renderGroundDetails(data);
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (!listing) {
    return (
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={48} color="#999" />
            <Text style={styles.errorText}>Listing not found</Text>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const user = listing.userId || {};
  const profilePicUrl =
    user.profileImage ||
    'https://via.placeholder.com/100?text=' +
      (user.fullName?.[0] || user.name?.[0] || 'U').toUpperCase();

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backIconButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Post Details</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#00FFA3"
              colors={['#00FFA3']}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {/* Images */}
          {listing.images && listing.images.length > 0 ? (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              style={styles.imageScrollView}
            >
              {listing.images.map((image, index) => (
                <Image
                  key={index}
                  source={{ uri: image.url }}
                  style={styles.image}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="image-outline" size={64} color="#666" />
              <Text style={styles.imagePlaceholderText}>No images</Text>
            </View>
          )}

          <View style={styles.content}>
            {/* Title and Description */}
            <View style={styles.titleSection}>
              <Text style={styles.title}>{listing.title}</Text>
              <View style={styles.badgeContainer}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {listing.sportType?.toUpperCase() || 'SPORT'}
                  </Text>
                </View>
                <View style={[styles.badge, styles.badgeSecondary]}>
                  <Text style={styles.badgeTextSecondary}>
                    {listing.listingType?.toUpperCase() || 'TYPE'}
                  </Text>
                </View>
              </View>
            </View>

            {listing.description && (
              <View style={styles.descriptionSection}>
                <Text style={styles.description}>{listing.description}</Text>
              </View>
            )}

            {/* Stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Ionicons name="eye-outline" size={20} color="#00FFA3" />
                <Text style={styles.statValue}>{listing.views || 0}</Text>
                <Text style={styles.statLabel}>Views</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="heart-outline" size={20} color="#00FFA3" />
                <Text style={styles.statValue}>
                  {listing.favorites?.length || 0}
                </Text>
                <Text style={styles.statLabel}>Favorites</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="star-outline" size={20} color="#00FFA3" />
                <Text style={styles.statValue}>
                  {listing.rating?.toFixed(1) || '0.0'}
                </Text>
                <Text style={styles.statLabel}>Rating</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="chatbubble-outline" size={20} color="#00FFA3" />
                <Text style={styles.statValue}>
                  {listing.reviews?.length || 0}
                </Text>
                <Text style={styles.statLabel}>Reviews</Text>
              </View>
            </View>

            {/* Specific Details based on listing type */}
            {renderSpecificDetails()}

            {/* Additional Data Details */}
            {listing.data && listing.data.description && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Additional Information</Text>
                <Text style={styles.detailValue}>
                  {listing.data.description}
                </Text>
              </View>
            )}

            {/* Pricing */}
            {listing.pricing && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Pricing</Text>
                {renderDetailRow(
                  'cash-outline',
                  'Currency',
                  listing.pricing.currency,
                )}
                {listing.pricing.price &&
                  renderDetailRow(
                    'cash-outline',
                    'Price',
                    `${listing.pricing.currency || 'USD'} ${
                      listing.pricing.price
                    }`,
                  )}
              </View>
            )}

            {/* Posted By Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Posted By</Text>
              <TouchableOpacity
                style={styles.ownerButton}
                onPress={() =>
                  navigation.navigate('OwnerProfile', {
                    userId: user._id || listing.userId,
                  })
                }
              >
                <Image
                  source={{ uri: profilePicUrl }}
                  style={styles.ownerAvatar}
                />
                <View style={styles.ownerInfo}>
                  <Text style={styles.ownerName}>
                    {user.fullName || user.name || 'Unknown User'}
                  </Text>
                  {/* <Text style={styles.ownerEmail}>
                    {user.email || 'No email provided'}
                  </Text> */}
                </View>
                <Ionicons name="chevron-forward" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {/* Dates */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Post Information</Text>
              {renderDetailRow(
                'calendar-outline',
                'Created',
                formatDate(listing.createdAt),
              )}
              {renderDetailRow(
                'time-outline',
                'Last Updated',
                formatDate(listing.updatedAt),
              )}
              {renderDetailRow(
                'checkmark-circle-outline',
                'Status',
                listing.status?.toUpperCase() || 'ACTIVE',
              )}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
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
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#00FFA3',
    marginTop: 16,
    fontSize: 16,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 255, 163, 0.2)',
    backgroundColor: 'rgba(13, 13, 58, 0.95)',
  },
  backIconButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  imageScrollView: {
    height: 300,
  },
  image: {
    width: SCREEN_WIDTH,
    height: 300,
  },
  imagePlaceholder: {
    width: SCREEN_WIDTH,
    height: 300,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    color: '#666',
    marginTop: 12,
    fontSize: 14,
  },
  content: {
    padding: 20,
  },
  titleSection: {
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  badge: {
    backgroundColor: '#00FFA3',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeSecondary: {
    backgroundColor: 'rgba(0, 255, 163, 0.2)',
  },
  badgeText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: 'bold',
  },
  badgeTextSecondary: {
    color: '#00FFA3',
    fontSize: 12,
    fontWeight: 'bold',
  },
  descriptionSection: {
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  description: {
    fontSize: 16,
    color: '#CCCCCC',
    lineHeight: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#999',
  },
  section: {
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00FFA3',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  detailIconContainer: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  ownerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  ownerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#00FFA3',
  },
  ownerInfo: {
    flex: 1,
    marginLeft: 16,
  },
  ownerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  ownerEmail: {
    fontSize: 14,
    color: '#999',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#999',
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#00FFA3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Removed skeleton styles since we don't use SkeletonPlaceholder anymore
});

export default ListingDetailsScreen;
