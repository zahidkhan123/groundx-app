import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  Alert,
  ActivityIndicator,
  Dimensions,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { marketplaceService } from '../../services/marketplaceService';
import Toast from 'react-native-toast-message';
import { useAuth } from '../../context/AuthContext';
import { useCredits } from '../../hooks/useCredits';

const { width, height } = Dimensions.get('window');

const MarketplaceAdDetailsScreen = ({ route, navigation }) => {
  const { adId } = route.params;
  const { user } = useAuth();
  const [ad, setAd] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [boosting, setBoosting] = useState(false);
  const [featuring, setFeaturing] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;
  const imageScrollRef = useRef(null);
  const creditsHookResult = useCredits();

  // Safely extract values with defaults - handle case where hook might return undefined
  const boostCredits = creditsHookResult?.boostCredits ?? 0;
  const featuredCredits = creditsHookResult?.featuredCredits ?? 0;
  const refetchCredits =
    creditsHookResult?.refetch ?? (() => Promise.resolve());

  useEffect(() => {
    loadAd();
  }, [adId]);

  const loadAd = async () => {
    try {
      setLoading(true);
      const response = await marketplaceService.getAdById(adId);
      if (response.success) {
        setAd(response.data);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load ad details',
        });
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error loading ad:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load ad details',
      });
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleCall = () => {
    if (ad?.contactNumber) {
      Linking.openURL(`tel:${ad.contactNumber}`);
    }
  };

  const handleWhatsApp = () => {
    if (ad?.contactNumber) {
      const phoneNumber = ad.contactNumber.replace(/[^0-9]/g, '');
      Linking.openURL(`whatsapp://send?phone=${phoneNumber}`);
    }
  };

  const handleReport = () => {
    Alert.alert('Report Ad', 'Are you sure you want to report this ad?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Report',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await marketplaceService.reportAd(adId);
            if (response.success) {
              Toast.show({
                type: 'success',
                text1: 'Success',
                text2: 'Ad reported successfully',
              });
            }
          } catch (error) {
            console.error('Error reporting ad:', error);
          }
        },
      },
    ]);
  };

  const handleBoost = () => {
    if (boostCredits < 1) {
      Alert.alert(
        'Insufficient Boost Credits',
        'You need boost credits to boost your ad. Buy a package with boost credits.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Buy Package',
            onPress: () => navigation.navigate('Packages'),
          },
        ],
      );
      return;
    }

    Alert.alert(
      'Boost Ad',
      'Boost your ad for 24 hours to get more visibility. This will use 1 boost credit.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Boost',
          onPress: async () => {
            try {
              setBoosting(true);
              const response = await marketplaceService.boostAd(adId);
              if (response.success) {
                await refetchCredits();
                await loadAd();
                Toast.show({
                  type: 'success',
                  text1: 'Success',
                  text2: 'Ad boosted successfully!',
                });
              } else {
                if (response.requiresPackage) {
                  Alert.alert(
                    'Insufficient Credits',
                    response.message || 'You need to buy a package.',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Buy Package',
                        onPress: () => navigation.navigate('Packages'),
                      },
                    ],
                  );
                } else {
                  Toast.show({
                    type: 'error',
                    text1: 'Error',
                    text2: response.message || 'Failed to boost ad',
                  });
                }
              }
            } catch (error) {
              console.error('Error boosting ad:', error);
              const errorMessage =
                error.response?.data?.message || 'Failed to boost ad';
              if (error.response?.data?.requiresPackage) {
                Alert.alert('Insufficient Credits', errorMessage, [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Buy Package',
                    onPress: () => navigation.navigate('Packages'),
                  },
                ]);
              } else {
                Toast.show({
                  type: 'error',
                  text1: 'Error',
                  text2: errorMessage,
                });
              }
            } finally {
              setBoosting(false);
            }
          },
        },
      ],
    );
  };

  const handleFeature = () => {
    if (featuredCredits < 1) {
      Alert.alert(
        'Insufficient Featured Credits',
        'You need featured credits to feature your ad. Buy a package with featured credits.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Buy Package',
            onPress: () => navigation.navigate('Packages'),
          },
        ],
      );
      return;
    }

    Alert.alert(
      'Feature Ad',
      'Feature your ad for 7 days to appear at the top of listings. This will use 1 featured credit.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Feature',
          onPress: async () => {
            try {
              setFeaturing(true);
              const response = await marketplaceService.featureAd(adId, 7);
              if (response.success) {
                await refetchCredits();
                await loadAd();
                Toast.show({
                  type: 'success',
                  text1: 'Success',
                  text2: 'Ad featured successfully!',
                });
              } else {
                if (response.requiresPackage) {
                  Alert.alert(
                    'Insufficient Credits',
                    response.message || 'You need to buy a package.',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Buy Package',
                        onPress: () => navigation.navigate('Packages'),
                      },
                    ],
                  );
                } else {
                  Toast.show({
                    type: 'error',
                    text1: 'Error',
                    text2: response.message || 'Failed to feature ad',
                  });
                }
              }
            } catch (error) {
              console.error('Error featuring ad:', error);
              const errorMessage =
                error.response?.data?.message || 'Failed to feature ad';
              if (error.response?.data?.requiresPackage) {
                Alert.alert('Insufficient Credits', errorMessage, [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Buy Package',
                    onPress: () => navigation.navigate('Packages'),
                  },
                ]);
              } else {
                Toast.show({
                  type: 'error',
                  text1: 'Error',
                  text2: errorMessage,
                });
              }
            } finally {
              setFeaturing(false);
            }
          },
        },
      ],
    );
  };

  const handleMarkAsSold = () => {
    Alert.alert(
      'Mark as Sold',
      'Are you sure you want to mark this ad as sold?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark as Sold',
          onPress: async () => {
            try {
              const response = await marketplaceService.markAsSold(adId);
              if (response.success) {
                Toast.show({
                  type: 'success',
                  text1: 'Success',
                  text2: 'Ad marked as sold',
                });
                loadAd();
              }
            } catch (error) {
              console.error('Error marking as sold:', error);
            }
          },
        },
      ],
    );
  };

  const handleWishlist = async () => {
    try {
      await marketplaceService.toggleWishlist(adId);
      setIsWishlisted(!isWishlisted);
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: isWishlisted ? 'Removed from wishlist' : 'Added to wishlist',
      });
    } catch (error) {
      console.error('Error toggling wishlist:', error);
    }
  };

  const handleImageScroll = event => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentImageIndex(index);
  };

  const goToNextImage = () => {
    if (ad?.images && currentImageIndex < ad.images.length - 1) {
      const nextIndex = currentImageIndex + 1;
      imageScrollRef.current?.scrollTo({
        x: nextIndex * width,
        animated: true,
      });
      setCurrentImageIndex(nextIndex);
    }
  };

  const goToPrevImage = () => {
    if (currentImageIndex > 0) {
      const prevIndex = currentImageIndex - 1;
      imageScrollRef.current?.scrollTo({
        x: prevIndex * width,
        animated: true,
      });
      setCurrentImageIndex(prevIndex);
    }
  };

  const isOwner =
    ad &&
    user &&
    (ad.sellerId._id?.toString() === user._id?.toString() ||
      ad.sellerId.toString() === user._id?.toString());

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  if (loading) {
    return (
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (!ad) {
    return null;
  }

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Sticky Header - Airbnb style */}
        <Animated.View
          style={[styles.stickyHeader, { opacity: headerOpacity }]}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.headerButton}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.stickyHeaderTitle} numberOfLines={1}>
            {ad.title}
          </Text>
          <TouchableOpacity
            onPress={handleWishlist}
            style={styles.headerButton}
          >
            <Ionicons
              name={isWishlisted ? 'heart' : 'heart-outline'}
              size={24}
              color={isWishlisted ? '#FF3B5C' : '#FFFFFF'}
            />
          </TouchableOpacity>
        </Animated.View>

        {/* Floating Header Buttons */}
        <View style={styles.floatingHeader}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.floatingButton}
          >
            <Ionicons name="arrow-back" size={24} color="#000000" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleWishlist}
            style={styles.floatingButton}
          >
            <Ionicons
              name={isWishlisted ? 'heart' : 'heart-outline'}
              size={24}
              color={isWishlisted ? '#FF3B5C' : '#000000'}
            />
          </TouchableOpacity>
        </View>

        <Animated.ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true },
          )}
          scrollEventThrottle={16}
        >
          {/* Image Gallery - Airbnb style with Slider */}
          {ad.images && ad.images.length > 0 && (
            <View style={styles.imageGallery}>
              <ScrollView
                ref={imageScrollRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleImageScroll}
                decelerationRate="fast"
                scrollEventThrottle={16}
              >
                {ad.images.map((image, index) => (
                  <Image
                    key={index}
                    source={{ uri: image }}
                    style={styles.galleryImage}
                    resizeMode="cover"
                  />
                ))}
              </ScrollView>

              {/* Navigation Arrows - Only show if more than 1 image */}
              {ad.images.length > 1 && (
                <>
                  {currentImageIndex > 0 && (
                    <TouchableOpacity
                      style={[styles.navButton, styles.navButtonLeft]}
                      onPress={goToPrevImage}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                  )}
                  {currentImageIndex < ad.images.length - 1 && (
                    <TouchableOpacity
                      style={[styles.navButton, styles.navButtonRight]}
                      onPress={goToNextImage}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name="chevron-forward"
                        size={24}
                        color="#FFFFFF"
                      />
                    </TouchableOpacity>
                  )}
                </>
              )}

              {/* Image Indicators - Only show if more than 1 image */}
              {ad.images.length > 1 && (
                <View style={styles.imageIndicators}>
                  {ad.images.map((_, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => {
                        imageScrollRef.current?.scrollTo({
                          x: index * width,
                          animated: true,
                        });
                        setCurrentImageIndex(index);
                      }}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.indicatorDot,
                          currentImageIndex === index &&
                            styles.indicatorDotActive,
                        ]}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Image Counter - Only show if more than 1 image */}
              {ad.images.length > 1 && (
                <View style={styles.imageCounter}>
                  <Text style={styles.imageCounterText}>
                    {currentImageIndex + 1} / {ad.images.length}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Content Section */}
          <View style={styles.content}>
            {/* Title and Price Section */}
            <View style={styles.titleSection}>
              <Text style={styles.title}>{ad.title}</Text>
              <View style={styles.priceRow}>
                <Text style={styles.price}>
                  Rs {ad.price?.toLocaleString()}
                </Text>
                {ad.isFeatured && (
                  <View style={styles.featuredBadge}>
                    <Ionicons name="star" size={14} color="#000000" />
                    <Text style={styles.featuredText}>Featured</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Location */}
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={18} color="#999" />
              <Text style={styles.locationText}>{ad.location}</Text>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Seller Section - Airbnb style */}
            <View style={styles.sellerSection}>
              <View style={styles.sellerHeader}>
                <View style={styles.sellerAvatar}>
                  {ad.sellerId?.profileImage ? (
                    <Image
                      source={{ uri: ad.sellerId.profileImage }}
                      style={styles.avatarImage}
                    />
                  ) : (
                    <Text style={styles.avatarText}>
                      {ad.sellerId?.fullName?.charAt(0).toUpperCase() || 'U'}
                    </Text>
                  )}
                </View>
                <View style={styles.sellerInfo}>
                  <View style={styles.sellerNameRow}>
                    <Text style={styles.sellerName}>
                      {ad.sellerId?.fullName || 'Unknown Seller'}
                    </Text>
                    {ad.sellerId?.isVerified && (
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color="#25D366"
                        style={{ marginLeft: 4 }}
                      />
                    )}
                  </View>
                  {ad.sellerId?.city && (
                    <Text style={styles.sellerLocation}>
                      {ad.sellerId.city}
                    </Text>
                  )}
                </View>
              </View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Description Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About this item</Text>
              <Text style={styles.description}>{ad.description}</Text>
            </View>

            {/* Category and Condition */}
            <View style={styles.badgesSection}>
              <View style={styles.badge}>
                <Text style={styles.badgeLabel}>Category</Text>
                <Text style={styles.badgeValue}>{ad.category}</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeLabel}>Condition</Text>
                <Text
                  style={[
                    styles.badgeValue,
                    ad.condition === 'New'
                      ? styles.newCondition
                      : styles.usedCondition,
                  ]}
                >
                  {ad.condition}
                </Text>
              </View>
            </View>

            {/* Stats */}
            <View style={styles.statsSection}>
              <View style={styles.stat}>
                <Ionicons name="eye-outline" size={20} color="#999" />
                <Text style={styles.statText}>{ad.viewsCount || 0} views</Text>
              </View>
              <View style={styles.stat}>
                <Ionicons name="heart-outline" size={20} color="#999" />
                <Text style={styles.statText}>
                  {ad.wishlistCount || 0} saved
                </Text>
              </View>
            </View>

            {/* Spacer for floating button */}
            <View style={{ height: 100 }} />
          </View>
        </Animated.ScrollView>

        {/* Floating Action Button - Airbnb style */}
        {!isOwner ? (
          <View style={styles.floatingActions}>
            <TouchableOpacity style={styles.primaryButton} onPress={handleCall}>
              <Ionicons name="call" size={20} color="#000000" />
              <Text style={styles.primaryButtonText}>Contact Seller</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleWhatsApp}
            >
              <Ionicons name="logo-whatsapp" size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.reportButton}
              onPress={handleReport}
            >
              <Ionicons name="flag-outline" size={18} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.floatingActions}>
            {ad.status === 'active' && (
              <>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={handleMarkAsSold}
                >
                  <Ionicons name="checkmark-circle" size={20} color="#000000" />
                  <Text style={styles.primaryButtonText}>Mark as Sold</Text>
                </TouchableOpacity>
                {!ad.isBoosted && (
                  <TouchableOpacity
                    style={[
                      styles.secondaryButton,
                      boosting && styles.buttonDisabled,
                    ]}
                    onPress={handleBoost}
                    disabled={boosting}
                  >
                    {boosting ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <>
                        <Ionicons name="rocket" size={18} color="#FFFFFF" />
                        <Text style={styles.secondaryButtonText}>Boost</Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}
                {!ad.isFeatured && (
                  <TouchableOpacity
                    style={[
                      styles.secondaryButton,
                      featuring && styles.buttonDisabled,
                    ]}
                    onPress={handleFeature}
                    disabled={featuring}
                  >
                    {featuring ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <>
                        <Ionicons name="star" size={18} color="#FFFFFF" />
                        <Text style={styles.secondaryButtonText}>Feature</Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        )}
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
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#999',
  },
  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    zIndex: 100,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  stickyHeaderTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginHorizontal: 12,
    textAlign: 'center',
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingHeader: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  floatingButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  scrollView: {
    flex: 1,
  },
  imageGallery: {
    width: width,
    height: height * 0.5,
    position: 'relative',
  },
  galleryImage: {
    width: width,
    height: height * 0.5,
  },
  imageIndicators: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  indicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  indicatorDotActive: {
    backgroundColor: '#FFFFFF',
    width: 24,
  },
  imageCounter: {
    position: 'absolute',
    bottom: 20,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  imageCounterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  navButton: {
    position: 'absolute',
    top: '50%',
    transform: [{ translateY: -20 }],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  navButtonLeft: {
    left: 16,
  },
  navButtonRight: {
    right: 16,
  },
  content: {
    padding: 20,
    backgroundColor: '#000000',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
  },
  titleSection: {
    marginBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
    lineHeight: 32,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00FFA3',
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00FFA3',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  featuredText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000000',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 6,
  },
  locationText: {
    fontSize: 16,
    color: '#999',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 24,
  },
  sellerSection: {
    marginBottom: 8,
  },
  sellerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sellerAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0, 255, 163, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00FFA3',
  },
  sellerInfo: {
    flex: 1,
  },
  sellerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  sellerName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  sellerLocation: {
    fontSize: 15,
    color: '#999',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#CCCCCC',
    lineHeight: 24,
  },
  badgesSection: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  badge: {
    flex: 1,
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  badgeLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  badgeValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  newCondition: {
    color: '#00FFA3',
  },
  usedCondition: {
    color: '#FFC107',
  },
  statsSection: {
    flexDirection: 'row',
    gap: 24,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statText: {
    fontSize: 15,
    color: '#999',
  },
  floatingActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#000000',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00FFA3',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#00FFA3',
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
  },
  reportButton: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 59, 48, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.5)',
  },
});

export default MarketplaceAdDetailsScreen;
