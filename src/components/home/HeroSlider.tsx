// path: mobile/src/components/home/HeroSlider.tsx
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { HeroSlideCard } from './HeroSlideCard';
import { homepageAPI, Banner } from '../../api/homepage';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export const HeroSlider: React.FC = () => {
  const navigation = useNavigation();
  const flatListRef = useRef<FlatList>(null);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const autoplayTimerRef = useRef<NodeJS.Timeout | null>(null);
  // Cache to track which banners have already been viewed in this session
  const viewedBannersRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    loadBanners();
    return () => {
      if (autoplayTimerRef.current) {
        clearInterval(autoplayTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // Track view when banner becomes visible (only once per banner per session)
    if (banners.length > 0 && banners[currentIndex]) {
      const bannerId = banners[currentIndex]._id;
      
      // Only track if this banner hasn't been viewed yet in this session
      if (!viewedBannersRef.current.has(bannerId)) {
        viewedBannersRef.current.add(bannerId);
        homepageAPI.trackBannerView(bannerId).catch(() => {
          // Silently fail if tracking fails
          // Remove from cache on failure so it can be retried later if needed
          viewedBannersRef.current.delete(bannerId);
        });
      }
    }
  }, [currentIndex, banners]);

  useEffect(() => {
    // Autoplay carousel
    if (banners.length > 1) {
      autoplayTimerRef.current = setInterval(() => {
        const nextIndex = (currentIndex + 1) % banners.length;
        try {
          flatListRef.current?.scrollToIndex({ 
            index: nextIndex, 
            animated: true,
            viewPosition: 0.5,
          });
          setCurrentIndex(nextIndex);
        } catch (error) {
          // Fallback if scrollToIndex fails
          console.warn('ScrollToIndex failed, using scrollToOffset:', error);
          const offset = width * nextIndex;
          flatListRef.current?.scrollToOffset({ offset, animated: true });
          setCurrentIndex(nextIndex);
        }
      }, 5000); // Change slide every 5 seconds
    }

    return () => {
      if (autoplayTimerRef.current) {
        clearInterval(autoplayTimerRef.current);
      }
    };
  }, [currentIndex, banners.length, width]);

  const loadBanners = async () => {
    try {
      setLoading(true);
      const response = await homepageAPI.getBanners();
      if (response.success && response.data) {
        // Filter out featured_ground banners - they will be shown in FeaturedBanners section
        const filteredBanners = response.data.filter(
          (banner) => banner.type !== 'featured_ground'
        );
        setBanners(filteredBanners);
      }
    } catch (error) {
      console.error('Error loading banners:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSlidePress = (banner: Banner) => {
    // Track click
    homepageAPI.trackBannerClick(banner._id).catch(() => {
      // Silently fail if tracking fails
    });

    // Navigate based on banner type
    // Handle both string ID and object (in case of populated data)
    const groundId = typeof banner.groundId === 'string' 
      ? banner.groundId 
      : (banner.groundId as any)?._id || (banner.groundId as any)?.toString();
    
    if (groundId) {
      navigation.navigate('GroundDetail' as never, { groundId: String(groundId) } as never);
    } else {
      // Navigate to grounds list or search
      navigation.navigate('GroundsList' as never);
    }
  };

  const onViewableItemsChanged = useCallback(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index || 0);
    }
  }, []);

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4ECDC4" />
      </View>
    );
  }

  if (banners.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={banners}
        renderItem={({ item }) => (
          <View style={{ width: width }}>
            <HeroSlideCard
              banner={item}
              onPress={() => handleSlidePress(item)}
            />
          </View>
        )}
        keyExtractor={(item) => item._id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        onScrollToIndexFailed={(info) => {
          // Fallback handler for scrollToIndex failures
          const wait = new Promise(resolve => setTimeout(resolve, 500));
          wait.then(() => {
            flatListRef.current?.scrollToIndex({ 
              index: info.index, 
              animated: true,
              viewPosition: 0.5,
            });
          });
        }}
        removeClippedSubviews={false}
        decelerationRate="fast"
      />
      {/* Dots indicator */}
      {banners.length > 1 && (
        <View style={styles.dotsContainer}>
          {banners.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentIndex && styles.dotActive,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  loadingContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#CCCCCC',
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: '#4ECDC4',
    width: 24,
  },
});

