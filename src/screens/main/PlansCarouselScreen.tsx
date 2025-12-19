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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { getAllPlans, getMyPlan, selectPlan, Plan } from '../../api/plan';

// Create animated FlatList for native driver support
const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.85;
const CARD_SPACING = 16;
// CARD_MARGIN accounts for centering: (screen width - card width - spacing margin) / 2
// The spacing margin (CARD_SPACING/2) is added by marginHorizontal on cardContainer
const CARD_MARGIN = (SCREEN_WIDTH - CARD_WIDTH - CARD_SPACING) / 2;
const SNAP_INTERVAL = CARD_WIDTH + CARD_SPACING;

// Exact gradient from requirements
const GRADIENT_COLORS = ['#000000', '#0d0d3a', '#1a1a2e'];

// Glassmorphism colors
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
    const inputRange = [
      (index - 1) * SNAP_INTERVAL,
      index * SNAP_INTERVAL,
      (index + 1) * SNAP_INTERVAL,
    ];

    Animated.parallel([
      Animated.spring(scale, {
        toValue: isActive ? 1.05 : 0.95,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
      Animated.timing(opacity, {
        toValue: isActive ? 1 : 0.7,
        duration: 200,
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
          <View style={styles.planNameRow}>
            <Text style={styles.planName}>{getPlanDisplayName()}</Text>
            {/* Best Value Badge - Next to plan name */}
            {isPopular && (
              <View style={styles.bestValueBadge}>
                <LinearGradient
                  colors={['#8B5CF6', '#3B82F6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.badgeGradient}
                >
                  <Text style={styles.badgeText}>BEST VALUE</Text>
                </LinearGradient>
              </View>
            )}
          </View>
          <View style={styles.taglineRow}>
            <Text style={styles.tagline}>{getTagline()}</Text>
            {/* Current Plan Badge */}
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
                <Icon name="checkmark" size={14} color="#00FFA3" />
              </View>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        {/* CTA Button */}
        <View style={styles.buttonContainer}>
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity
              style={[
                styles.ctaButton,
                isCurrentPlan && styles.ctaButtonCurrent,
                isPopular && !isCurrentPlan && styles.ctaButtonGradient,
              ]}
              onPress={() => onSelect(plan.planType)}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              disabled={isCurrentPlan || selecting}
              activeOpacity={0.9}
            >
            {isPopular && !isCurrentPlan ? (
              <LinearGradient
                colors={['#8B5CF6', '#3B82F6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.buttonGradient}
              >
                <Text style={styles.ctaButtonTextGradient}>
                  {isCurrentPlan ? 'Current Plan' : 'Select Membership'}
                </Text>
              </LinearGradient>
            ) : (
                <Text
                  style={[
                    styles.ctaButtonText,
                    isCurrentPlan && styles.ctaButtonTextCurrent,
                  ]}
                >
                  {isCurrentPlan ? 'Current Plan' : 'Select Membership'}
                </Text>
            )}
          </TouchableOpacity>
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
      
      // Check if payment is required
      if (response.data?.requiresPayment) {
        // Navigate to payment screen with transaction details
        navigation.navigate('Payment' as never, {
          plan: plans.find(p => p.planType === planType),
          transactionId: response.data.transactionId,
          amount: response.data.amount,
          isRenewal: false,
          existingTransaction: response.data.existingTransaction || false,
        } as never);
      } else {
        // FREE plan activated immediately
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
      useNativeDriver: false, // Changed to false for scroll position tracking
      listener: (event: any) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        // Find the closest snap offset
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

  // Calculate snap offsets for perfect centering
  // With adjusted CARD_MARGIN, first card should center at offset 0
  const snapOffsets = useMemo(() => {
    if (plans.length === 0) return [];
    return plans.map((_, index) => {
      // Each card is spaced by SNAP_INTERVAL from the previous one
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
  container: {
    flex: 1,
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
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 12,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '400',
  },
  carouselContent: {
    paddingLeft: CARD_MARGIN,
    paddingRight: CARD_MARGIN,
    paddingVertical: 20,
    alignItems: 'center',
  },
  cardContainer: {
    width: CARD_WIDTH,
    marginHorizontal: CARD_SPACING / 2,
  },
  card: {
    width: '100%',
    backgroundColor: GLASS_BG,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
    padding: 24,
    minHeight: SCREEN_HEIGHT * 0.65,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 12,
    justifyContent: 'space-between',
    overflow: 'visible',
  },
  planNameContainer: {
    marginTop: 8,
    marginBottom: 20,
  },
  planNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  planName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  bestValueBadge: {
    alignSelf: 'flex-start',
  },
  badgeGradient: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '400',
  },
  currentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 163, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.3)',
  },
  currentBadgeText: {
    color: '#00FFA3',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 24,
  },
  price: {
    fontSize: 48,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  pricePeriod: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.6)',
    marginLeft: 8,
    fontWeight: '400',
  },
  commissionContainer: {
    alignItems: 'center',
    marginBottom: 28,
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  commissionLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 8,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  commissionValue: {
    fontSize: 40,
    fontWeight: '700',
    color: '#00FFA3',
    letterSpacing: -0.5,
  },
  commissionNote: {
    fontSize: 11,
    color: '#00FFA3',
    marginTop: 4,
    fontWeight: '500',
  },
  featuresContainer: {
    marginBottom: 20,
    flexShrink: 0,
  },
  buttonContainer: {
    marginTop: 'auto',
    flexShrink: 0,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  checkIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 255, 163, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  featureText: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    flex: 1,
    lineHeight: 22,
    fontWeight: '400',
  },
  ctaButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    overflow: 'hidden',
  },
  ctaButtonCurrent: {
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    borderColor: 'rgba(0, 255, 163, 0.3)',
  },
  ctaButtonGradient: {
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  buttonGradient: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  ctaButtonTextCurrent: {
    color: '#00FFA3',
  },
  ctaButtonTextGradient: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
  },
  indicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 4,
  },
  indicatorDotActive: {
    width: 24,
    backgroundColor: '#00FFA3',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#00CFFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#000000',
    fontWeight: '600',
    fontSize: 16,
  },
});
