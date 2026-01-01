import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { getAllPlans, getMyPlan, selectPlan, Plan } from '../../api/plan';

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.84; // slightly smaller for more vertical space
const CARD_SPACING = 15; // less spacing between cards
const CARD_MARGIN = (SCREEN_WIDTH - CARD_WIDTH - CARD_SPACING) / 2;
const SNAP_INTERVAL = CARD_WIDTH + CARD_SPACING;
const GRADIENT_COLORS = ['#000000', '#0d0d3a', '#1a1a2e'];
const GLASS_BG = 'rgba(255, 255, 255, 0.06)';
const GLASS_BORDER = 'rgba(255, 255, 255, 0.12)';

interface PlanCardProps {
  plan: Plan;
  index: number;
  scrollX: Animated.Value;
  currentIndex: number;
  isCurrentPlan: boolean;
  onSelect: (planType: string) => void;
  selecting: boolean;
}

const PlanCard: React.FC<PlanCardProps> = ({
  plan,
  index,
  scrollX,
  currentIndex,
  isCurrentPlan,
  onSelect,
  selecting,
}) => {
  const scale = useRef(new Animated.Value(0.95)).current;
  const opacity = useRef(new Animated.Value(0.8)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const isActive = currentIndex === index;
  const isPopular = plan.planType === 'MEDIUM';

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: isActive ? 1.04 : 0.96,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
      Animated.timing(opacity, {
        toValue: isActive ? 1 : 0.7,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isActive, index, scale, opacity]);

  const handlePressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.95,
      useNativeDriver: true,
      tension: 300,
      friction: 10,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      useNativeDriver: true,
      tension: 300,
      friction: 10,
    }).start();
  };

  const getPlanFeatures = () => {
    return [
      plan.commissionRate === 0 
        ? 'Keep 100% of your revenue • Zero platform fees'
        : `Retain ${100 - plan.commissionRate}% of every booking`,
      `Up to ${plan.maxGrounds} active venues`,
      `${plan.featuredLimit} Featured visibility slots`,
      `${plan.sponsoredLimit} Premium placement slots`,
    ];
  };

  const getPlanDisplayName = () => {
    if (plan.planType === 'BASIC') return 'Free';
    if (plan.planType === 'MEDIUM') return 'Pro';
    return 'Platinum';
  };

  const getTagline = () => {
    if (plan.planType === 'BASIC') return 'Foundation';
    if (plan.planType === 'MEDIUM') return 'Professional';
    return 'Enterprise';
  };

  return (
    <Animated.View
      style={[
        styles.cardContainer,
        {
          transform: [{ scale }],
          opacity,
        },
      ]}
    >
      <View style={styles.card}>
        {/* Plan Name with Badges */}
        <View style={styles.planNameContainer}>
          <View style={styles.planNameRowNoWrap}>
            <Text style={styles.planName}>{getPlanDisplayName()}</Text>
            {isPopular && (
              <LinearGradient
                colors={['#8B5CF6', '#3B82F6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.bestValueBadgeFixed}
              >
                <Text
                  style={styles.badgeTextFixed}
                  allowFontScaling={false}
                  numberOfLines={1}
                  // The iOS fix: force native driver text rendering and better padding/height
                >
                  BEST VALUE
                </Text>
              </LinearGradient>
            )}
          </View>
          <View style={styles.taglineRow}>
            <Text style={styles.tagline}>{getTagline()}</Text>
            {isCurrentPlan && (
              <View style={styles.currentBadge}>
                <Icon name="checkmark-circle" size={12} color="#00FFA3" />
                <Text style={styles.currentBadgeText}>Current</Text>
              </View>
            )}
          </View>
        </View>

        {/* Price */}
        <View style={styles.priceContainer}>
          <Text style={styles.price}>
            PKR {plan.monthlyFee.toLocaleString()}
          </Text>
          {plan.monthlyFee > 0 && (
            <Text style={styles.pricePeriod}>/month</Text>
          )}
          {plan.monthlyFee === 0 && (
            <Text style={styles.pricePeriod}>Forever</Text>
          )}
        </View>

        {/* Commission Highlight */}
        <View style={styles.commissionContainer}>
          <Text style={styles.commissionLabel}>Platform Fee</Text>
          <Text style={styles.commissionValue}>{plan.commissionRate}%</Text>
          {plan.commissionRate === 0 ? (
            <Text style={styles.commissionNote}>Keep 100% • Zero fees</Text>
          ) : (
            <Text style={styles.commissionNote}>Retain {100 - plan.commissionRate}% per booking</Text>
          )}
        </View>

        {/* Feature List */}
        <View style={styles.featuresContainer}>
          {getPlanFeatures().map((feature, idx) => (
            <View key={idx} style={styles.featureItem}>
              <View style={styles.checkIcon}>
                <Icon name="checkmark" size={13} color="#00FFA3" />
              </View>
              <Text style={styles.featureText} numberOfLines={2} ellipsizeMode="tail">
                {feature}
              </Text>
            </View>
          ))}
        </View>

        {/* CTA Button (fixed: linear gradient wraps Touchable, not the Text!) */}
        <View style={styles.buttonContainer}>
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            {isPopular && !isCurrentPlan ? (
              <LinearGradient
                colors={['#8B5CF6', '#3B82F6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.buttonGradient}
              >
                <TouchableOpacity
                  style={[styles.ctaButton, styles.ctaButtonGradientFix]}
                  onPress={() => onSelect(plan.planType)}
                  onPressIn={handlePressIn}
                  onPressOut={handlePressOut}
                  disabled={isCurrentPlan || selecting}
                  activeOpacity={0.9}
                >
                  <Text
                    style={[
                      styles.ctaButtonTextGradient,
                      Platform.OS === 'ios' && { backgroundColor: 'transparent' },
                    ]}
                    adjustsFontSizeToFit
                    numberOfLines={1}
                  >
                    {isCurrentPlan ? 'Current Plan' : 'Select Membership'}
                  </Text>
                </TouchableOpacity>
              </LinearGradient>
            ) : (
              <TouchableOpacity
                style={[
                  styles.ctaButton,
                  isCurrentPlan && styles.ctaButtonCurrent,
                ]}
                onPress={() => onSelect(plan.planType)}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={isCurrentPlan || selecting}
                activeOpacity={0.9}
              >
                <Text
                  style={[
                    styles.ctaButtonText,
                    isCurrentPlan && styles.ctaButtonTextCurrent,
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {isCurrentPlan ? 'Current Plan' : 'Select Membership'}
                </Text>
              </TouchableOpacity>
            )}
          </Animated.View>
        </View>
      </View>
    </Animated.View>
  );
};

export default function PlansCarouselScreen() {
  const navigation = useNavigation();
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<any>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [currentPlanType, setCurrentPlanType] = useState<string>('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [plansData, myPlan] = await Promise.all([
        getAllPlans(),
        getMyPlan(),
      ]);

      if (!plansData || plansData.length === 0) {
        Alert.alert('Error', 'No plans available');
        setLoading(false);
        return;
      }

      setPlans(plansData);
      if (myPlan && myPlan.plan) {
        setCurrentPlanType(myPlan.plan.planType);
      }

      // Scroll to current plan
      const currentPlanIndex = plansData.findIndex(
        (p) => p.planType === myPlan?.plan?.planType
      );
      if (currentPlanIndex >= 0) {
        setTimeout(() => {
          const snapOffsets = plansData.map((_, index) => {
            return index * SNAP_INTERVAL;
          });
          flatListRef.current?.scrollToOffset({
            offset: snapOffsets[currentPlanIndex] || 0,
            animated: false,
          });
          setCurrentIndex(currentPlanIndex);
        }, 100);
      } else {
        setCurrentIndex(0);
      }
    } catch (error: any) {
      console.error('Error loading plans:', error);
      const errorMessage =
        error.message || error.response?.data?.message || 'Failed to load plans';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = async (planType: string) => {
    if (planType === currentPlanType) {
      Alert.alert('Info', 'This is your current plan');
      return;
    }

    try {
      setSelecting(true);
      const response = await selectPlan(planType as 'BASIC' | 'MEDIUM' | 'ADVANCED');
      if (response.data?.requiresPayment) {
        navigation.navigate('Payment' as never, {
          plan: plans.find(p => p.planType === planType),
          transactionId: response.data.transactionId,
          amount: response.data.amount,
          isRenewal: false,
          existingTransaction: response.data.existingTransaction || false,
        } as never);
      } else {
        Alert.alert('Success', `Plan ${planType} activated successfully`, [
          {
            text: 'OK',
            onPress: () => {
              navigation.goBack();
            },
          },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to select plan');
    } finally {
      setSelecting(false);
    }
  };

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    {
      useNativeDriver: false,
      listener: (event: any) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        const offsets = plans.map((_, index) => {
          return index * SNAP_INTERVAL;
        });
        let closestIndex = 0;
        let minDistance = Math.abs(offsetX - offsets[0]);
        offsets.forEach((offset, index) => {
          const distance = Math.abs(offsetX - offset);
          if (distance < minDistance) {
            minDistance = distance;
            closestIndex = index;
          }
        });
        setCurrentIndex(closestIndex);
      },
    }
  );

  const snapOffsets = useMemo(() => {
    if (plans.length === 0) return [];
    return plans.map((_, index) => {
      return index * SNAP_INTERVAL;
    });
  }, [plans]);

  const getItemLayout = (_: any, index: number) => ({
    length: SNAP_INTERVAL,
    offset: index * SNAP_INTERVAL,
    index,
  });

  const renderPlanCard = ({ item, index }: { item: Plan; index: number }) => {
    return (
      <PlanCard
        plan={item}
        index={index}
        scrollX={scrollX}
        currentIndex={currentIndex}
        isCurrentPlan={item.planType === currentPlanType}
        onSelect={handleSelectPlan}
        selecting={selecting}
      />
    );
  };

  if (loading) {
    return (
      <LinearGradient colors={GRADIENT_COLORS} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
            <Text style={styles.loadingText}>Loading plans...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (plans.length === 0 && !loading) {
    return (
      <LinearGradient colors={GRADIENT_COLORS} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.backButton} />
          </View>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>No plans available</Text>
            <TouchableOpacity onPress={loadData} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={GRADIENT_COLORS} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Icon name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.backButton} />
        </View>

        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>Select Your Membership</Text>
          <Text style={styles.subtitle}>Premium features. Flexible terms.</Text>
        </View>

        {/* Carousel */}
        <AnimatedFlatList
          ref={flatListRef}
          data={plans}
          renderItem={renderPlanCard}
          keyExtractor={(item) => item.planType}
          horizontal
          pagingEnabled={false}
          snapToOffsets={snapOffsets}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselContent}
          onScroll={onScroll}
          scrollEventThrottle={16}
          getItemLayout={getItemLayout}
          onScrollToIndexFailed={(info) => {
            const wait = new Promise((resolve) => setTimeout(resolve, 500));
            wait.then(() => {
              flatListRef.current?.scrollToOffset({
                offset: snapOffsets[info.index] || info.index * SNAP_INTERVAL,
                animated: true,
              });
            });
          }}
        />

        {/* Scroll Indicator Dots */}
        <View style={styles.indicatorContainer}>
          {plans.map((_, index) => {
            const isActive = currentIndex === index;
            return (
              <View
                key={index}
                style={[
                  styles.indicatorDot,
                  isActive && styles.indicatorDotActive,
                ]}
              />
            );
          })}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 12,
    fontSize: 15,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  backButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleSection: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  title: {
    fontSize: 29,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '400',
  },
  carouselContent: {
    paddingLeft: CARD_MARGIN,
    paddingRight: CARD_MARGIN,
    paddingVertical: 18,
    alignItems: 'center',
  },
  cardContainer: {
    width: CARD_WIDTH,
    marginHorizontal: CARD_SPACING / 2,
  },
  card: {
    width: '100%',
    backgroundColor: GLASS_BG,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
    padding: 20,
    minHeight: SCREEN_HEIGHT * 0.51, // reduced
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 17,
    elevation: 10,
    justifyContent: 'flex-start',
    overflow: 'visible',
  },
  planNameContainer: {
    marginTop: 6,
    marginBottom: 15,
  },
  // main fix: planNameRowNoWrap disables flexWrap and adds row/center
  planNameRowNoWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    // Remove flexWrap, gap, etc. to force the badge on the right of the planName
    // Add a fixed height to visually align on iOS
    ...Platform.select({
      ios: {
        minHeight: 30, // Increased to accommodate larger badge
      },
      android: {
        minHeight: 29,
      },
    }),
  },
  planName: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  // main fix here
  bestValueBadgeFixed: {
    marginLeft: 9,
    borderRadius: 11,
    // Give shadow on iOS, guarantee enough minWidth
    ...Platform.select({
      ios: {
        shadowColor: '#2222FF',
        shadowOpacity: 0.12,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 7,
        paddingHorizontal: 1,
        paddingVertical: 1,
        minWidth: 100, // Increased for iOS to accommodate "BEST VALUE" text
        height: 26, // Increased height for iOS to prevent text clipping
        minHeight: 26,
      },
      android: {
        paddingHorizontal: 11,
        paddingVertical: 5,
        minWidth: 60,
        height: 23,
      },
    }),
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0, // Prevent badge from being compressed
    overflow: 'hidden', // Hide overflow to keep text inside
  },
  badgeTextFixed: {
    color: '#FFFFFF',
    fontSize: 11.7,
    fontWeight: '700',
    letterSpacing: 0.7,
    textAlign: 'center',
    includeFontPadding: false,
    paddingVertical: 0,
    paddingHorizontal: 0,
    // Explicitly set backgroundColor to transparent, force visibility on iOS
    backgroundColor: 'transparent',
    ...Platform.select({
      ios: {
        lineHeight: 14, // Adjusted lineHeight to fit within badge height
      },
      android: {},
    }),
  },
  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  tagline: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.57)',
    fontWeight: '400',
    flex: 1,
    marginRight: 6,
  },
  currentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 163, 0.13)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.24)',
    marginLeft: 6,
  },
  currentBadgeText: {
    color: '#00FFA3',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 3,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 13,
  },
  price: {
    fontSize: 30,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  pricePeriod: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    marginLeft: 4,
    fontWeight: '400',
  },
  commissionContainer: {
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 10,
    paddingHorizontal: 13,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
  },
  commissionLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 4,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  commissionValue: {
    fontSize: 21,
    fontWeight: '700',
    color: '#00FFA3',
    letterSpacing: -0.3,
  },
  commissionNote: {
    fontSize: 10,
    color: '#00FFA3',
    marginTop: 2,
    fontWeight: '500',
    textAlign: 'center',
  },
  featuresContainer: {
    marginBottom: 7,
    flexShrink: 0,
  },
  buttonContainer: {
    marginTop: 5,
    flexShrink: 0,
    justifyContent: 'flex-end',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
    minHeight: 20,
  },
  checkIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 255, 163, 0.13)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 7,
    marginTop: 2,
  },
  featureText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.87)',
    flex: 1,
    lineHeight: 17,
    fontWeight: '400',
  },
  ctaButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 10,
    borderRadius: 13,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    overflow: 'hidden',
    minHeight: 37,
    minWidth: 120,
    justifyContent: 'center',
  },
  ctaButtonGradientFix: {
    borderWidth: 0,
    backgroundColor: 'transparent',
    paddingVertical: 0,
    borderRadius: 13,
  },
  ctaButtonCurrent: {
    backgroundColor: 'rgba(0, 255, 163, 0.11)',
    borderColor: 'rgba(0, 255, 163, 0.21)',
  },
  ctaButtonGradient: {
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  buttonGradient: {
    width: '100%',
    paddingVertical: 0,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 37,
    minWidth: 120,
  },
  ctaButtonText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  ctaButtonTextCurrent: {
    color: '#00FFA3',
  },
  ctaButtonTextGradient: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    textAlign: 'center',
    includeFontPadding: false,
    paddingHorizontal: 4,
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 13,
  },
  indicatorDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 3,
  },
  indicatorDotActive: {
    width: 18,
    backgroundColor: '#00FFA3',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },
  errorText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginBottom: 14,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#00CFFF',
    paddingHorizontal: 17,
    paddingVertical: 9,
    borderRadius: 9,
  },
  retryButtonText: {
    color: '#000000',
    fontWeight: '600',
    fontSize: 14,
  },
});
