import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { getMyPlan, PlanResponse, getSubscriptionStatus, SubscriptionStatus } from '../../api/plan';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Exact gradient from requirements
const GRADIENT_COLORS = ['#000000', '#0d0d3a', '#1a1a2e'];

// Glassmorphism colors
const GLASS_BG = 'rgba(255, 255, 255, 0.08)';
const GLASS_BORDER = 'rgba(255, 255, 255, 0.15)';

interface ProgressCardProps {
  label: string;
  used: number;
  limit: number;
  color: string;
}

const ProgressCard: React.FC<ProgressCardProps> = ({ label, used, limit, color }) => {
  const progress = limit > 0 ? (used / limit) * 100 : 0;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const widthInterpolated = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.progressCard}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressLabel}>{label}</Text>
        <Text style={styles.progressValue}>
          {used} / {limit}
        </Text>
      </View>
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBackground}>
          <Animated.View
            style={[
              styles.progressBarFill,
              {
                width: widthInterpolated,
                backgroundColor: color,
              },
            ]}
          >
            <LinearGradient
              colors={[color, color + '80']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </View>
      </View>
    </View>
  );
};

export default function PlanOverviewScreen() {
  const navigation = useNavigation();
  const [planData, setPlanData] = useState<PlanResponse | null>(null);
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(1)).current; // Start visible
  const cardScale = useRef(new Animated.Value(1)).current; // Start at normal scale
  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadPlan();
    
    // Start animations after a short delay to ensure content is rendered
    const timer = setTimeout(() => {
      // Fade-in animation (start from 0.8 for subtle effect)
      fadeAnim.setValue(0.8);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();

      // Slow float animation for card
      const floatAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(cardScale, {
            toValue: 1.01,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(cardScale, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
        ])
      );
      floatAnimation.start();
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const loadPlan = async () => {
    try {
      setLoading(true);
      const [data, status] = await Promise.all([
        getMyPlan(),
        getSubscriptionStatus().catch(() => null), // Don't fail if status check fails
      ]);
      
      console.log('PlanOverviewScreen - Plan data received:', JSON.stringify(data, null, 2));
      
      if (!data) {
        console.error('PlanOverviewScreen - No data received');
        Alert.alert('Error', 'No plan data received');
        setLoading(false);
        return;
      }

      if (!data.plan || !data.usage || !data.earnings) {
        console.error('PlanOverviewScreen - Invalid data structure:', data);
        Alert.alert('Error', 'Invalid plan data structure');
        setLoading(false);
        return;
      }

      setPlanData(data);
      setSubscriptionStatus(status);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    } catch (error: any) {
      console.error('Error loading plan:', error);
      const errorMessage =
        error.message || error.response?.data?.message || 'Failed to load plan';
      Alert.alert('Error', errorMessage);
      setPlanData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleButtonPress = () => {
    Animated.sequence([
      Animated.spring(buttonScale, {
        toValue: 0.95,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }),
      Animated.spring(buttonScale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }),
    ]).start();
    navigation.navigate('PlansCarousel' as never);
  };

  const formatRenewalDate = (expiryDate?: string) => {
    if (!expiryDate) return 'Never expires';
    const date = new Date(expiryDate);
    return `Renews on ${date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })}`;
  };

  if (loading) {
    return (
      <LinearGradient colors={GRADIENT_COLORS} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
            <Text style={styles.loadingText}>Loading plan...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (!planData) {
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
          </View>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Failed to load plan data</Text>
            <TouchableOpacity onPress={loadPlan} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // Safely destructure with fallbacks
  const plan = planData?.plan;
  const usage = planData?.usage;
  const earnings = planData?.earnings;

  console.log('PlanOverviewScreen - Rendering with data:', {
    hasPlan: !!plan,
    hasUsage: !!usage,
    hasEarnings: !!earnings,
    planType: plan?.planType,
  });

  // Use fallback values if data is missing
  const safePlan = plan || {
    planType: 'BASIC',
    monthlyFee: 0,
    commissionRate: 15,
    expiryDate: undefined,
    isActive: true,
  };

  const safeUsage = usage || {
    activeGrounds: 0,
    maxGrounds: 3,
    featuredUsed: 0,
    featuredLimit: 0,
    sponsoredUsed: 0,
    sponsoredLimit: 0,
  };

  const safeEarnings = earnings || {
    totalEarnings: 0,
    totalCommission: 0,
    netEarnings: 0,
  };

  const commissionRate = safePlan.commissionRate || 0;

  // Get plan display name
  const getPlanDisplayName = () => {
    if (safePlan.planType === 'BASIC') return 'Free';
    if (safePlan.planType === 'MEDIUM') return 'Pro';
    return 'Platinum';
  };

  // Calculate potential savings
  const potentialSavings =
    safePlan.planType === 'BASIC'
      ? safeEarnings.totalCommission * (5 / 15)
      : safePlan.planType === 'MEDIUM'
      ? safeEarnings.totalCommission * (10 / 10)
      : 0;

  // Render subscription status warning
  const renderSubscriptionWarning = () => {
    if (!subscriptionStatus) return null;

    const { isExpired, isInGracePeriod, daysUntilExpiry, daysInGracePeriod, gracePeriodEndDate } = subscriptionStatus;

    if (isExpired && !isInGracePeriod) {
      return (
        <View style={styles.warningBanner}>
          <Icon name="warning" size={20} color="#FF6B6B" />
          <Text style={styles.warningText}>
            Your subscription has expired. Please renew to continue using all features.
          </Text>
        </View>
      );
    }

    if (isInGracePeriod) {
      return (
        <View style={styles.warningBanner}>
          <Icon name="time-outline" size={20} color="#FFA500" />
          <Text style={styles.warningText}>
            Grace period active. {daysInGracePeriod} days remaining. Renew now to avoid service interruption.
          </Text>
        </View>
      );
    }

    if (daysUntilExpiry !== undefined && daysUntilExpiry <= 7) {
      return (
        <View style={styles.warningBanner}>
          <Icon name="alert-circle-outline" size={20} color="#FFA500" />
          <Text style={styles.warningText}>
            Your subscription expires in {daysUntilExpiry} days. Renew now to avoid interruption.
          </Text>
        </View>
      );
    }

    return null;
  };

  return (
    <LinearGradient colors={GRADIENT_COLORS} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Icon name="arrow-back" size={24} color="rgba(255, 255, 255, 0.9)" />
          </TouchableOpacity>
        </View>
        
        {/* Subscription Status Warning */}
        {renderSubscriptionWarning()}

        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Title Section */}
            <View style={styles.titleSection}>
              <Text style={styles.title}>Your Membership</Text>
              <Text style={styles.subtitle}>
                Exclusive access to premium features and insights
              </Text>
            </View>

            {/* Current Plan Card */}
            <Animated.View style={{ transform: [{ scale: cardScale }] }}>
              <View style={styles.planCard}>
                {/* Current Plan Badge */}
                <View style={styles.currentPlanBadge}>
                  <Text style={styles.currentPlanText}>Current Plan</Text>
                </View>

                {/* Plan Name */}
                <Text style={styles.planName}>{getPlanDisplayName()}</Text>

                {/* Price */}
                <View style={styles.priceContainer}>
                  <Text style={styles.price}>
                    PKR {safePlan.monthlyFee.toLocaleString()}
                  </Text>
                  {safePlan.monthlyFee > 0 && (
                    <Text style={styles.pricePeriod}>/month</Text>
                  )}
                  {safePlan.monthlyFee === 0 && (
                    <Text style={styles.pricePeriod}>Forever</Text>
                  )}
                </View>

                {/* Plan Features List */}
                <View style={styles.planFeaturesList}>
                  <View style={styles.featureItem}>
                    <Icon name="checkmark-circle" size={20} color="#00FFA3" />
                    <Text style={styles.featureText}>
                      {commissionRate === 0 
                        ? 'Keep 100% • Zero platform fees'
                        : `Retain ${100 - commissionRate}% of every booking`}
                    </Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Icon name="checkmark-circle" size={20} color="#00FFA3" />
                    <Text style={styles.featureText}>
                      Up to {safeUsage.maxGrounds} active venues
                    </Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Icon name="checkmark-circle" size={20} color="#00FFA3" />
                    <Text style={styles.featureText}>
                      {safeUsage.featuredLimit} Featured visibility slots
                    </Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Icon name="checkmark-circle" size={20} color="#00FFA3" />
                    <Text style={styles.featureText}>
                      {safeUsage.sponsoredLimit} Premium placement slots
                    </Text>
                  </View>
                </View>
              </View>
            </Animated.View>

            {/* Usage / Limits Section */}
            <View style={styles.usageSection}>
              <Text style={styles.sectionTitle}>Usage & Limits</Text>

              <ProgressCard
                label="Active Venues"
                used={safeUsage.activeGrounds}
                limit={safeUsage.maxGrounds}
                color="#00FFA3"
              />

              {safeUsage.featuredLimit > 0 && (
                <ProgressCard
                  label="Featured Visibility"
                  used={safeUsage.featuredUsed}
                  limit={safeUsage.featuredLimit}
                  color="#00CFFF"
                />
              )}

              {safeUsage.sponsoredLimit > 0 && (
                <ProgressCard
                  label="Premium Placement"
                  used={safeUsage.sponsoredUsed}
                  limit={safeUsage.sponsoredLimit}
                  color="#FFD700"
                />
              )}
            </View>

            {/* Earnings Summary */}
            <View style={styles.earningsSection}>
              <Text style={styles.sectionTitle}>Revenue Performance</Text>
              <View style={styles.earningsCard}>
                <View style={styles.earningsRow}>
                  <Text style={styles.earningsLabel}>Total Revenue</Text>
                  <Text style={styles.earningsValue}>
                    PKR {safeEarnings.totalEarnings.toLocaleString()}
                  </Text>
                </View>
                <View style={styles.earningsRow}>
                  <Text style={styles.earningsLabel}>Platform Fees</Text>
                  <Text style={styles.commissionAmount}>
                    PKR {safeEarnings.totalCommission.toLocaleString()}
                  </Text>
                </View>
                <View style={[styles.earningsRow, styles.netEarningsRow]}>
                  <View style={styles.netEarningsLabelContainer}>
                    <Text style={styles.netEarningsLabel}>Your Earnings</Text>
                    <Text style={styles.netEarningsSubtext}>
                      (Net payout after platform fees)
                    </Text>
                  </View>
                  <Text style={styles.netEarningsValue}>
                    PKR {safeEarnings.netEarnings.toLocaleString()}
                  </Text>
                </View>
              </View>

              {/* Savings Insight */}
              {potentialSavings > 0 && (
                <View style={styles.savingsCard}>
                  <Icon name="diamond-outline" size={20} color="#00FFA3" />
                  <Text style={styles.savingsText}>
                    Unlock an additional PKR {potentialSavings.toLocaleString()} in revenue by upgrading
                  </Text>
                </View>
              )}
            </View>

            {/* Actions Section */}
            <View style={styles.actionsSection}>
              {/* Primary Button */}
              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <LinearGradient
                  colors={['#8B5CF6', '#3B82F6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.upgradeButtonGradient}
                >
                  <TouchableOpacity
                    style={styles.upgradeButton}
                    onPress={handleButtonPress}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.upgradeButtonText}>Explore Premium Plans</Text>
                  </TouchableOpacity>
                </LinearGradient>
              </Animated.View>

              {/* Secondary Actions */}
              <View style={styles.secondaryActions}>
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={() => navigation.navigate('PlansCarousel' as never)}
                >
                  <Text style={styles.secondaryButtonText}>Compare Plans</Text>
                </TouchableOpacity>
                <View style={styles.secondaryButtonDivider} />
                <TouchableOpacity style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>Billing & Invoices</Text>
                </TouchableOpacity>
                <View style={styles.secondaryButtonDivider} />
                <TouchableOpacity style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>Manage Subscription</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </Animated.View>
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
  content: {
    flex: 1,
    width: '100%',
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
  scrollContent: {
    paddingBottom: 32,
  },
  titleSection: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
  },
  title: {
    fontSize: 36,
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
  planCard: {
    backgroundColor: GLASS_BG,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
    padding: 28,
    marginHorizontal: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 12,
  },
  currentPlanBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0, 255, 163, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.3)',
  },
  currentPlanText: {
    color: '#00FFA3',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  planName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  price: {
    fontSize: 42,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  pricePeriod: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.6)',
    marginLeft: 8,
    fontWeight: '400',
  },
  planFeaturesList: {
    marginTop: 24,
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '400',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  usageSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  progressCard: {
    backgroundColor: GLASS_BG,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
    padding: 16,
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '500',
  },
  progressValue: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  progressBarContainer: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarBackground: {
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  earningsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  earningsCard: {
    backgroundColor: GLASS_BG,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
    padding: 20,
  },
  earningsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  netEarningsRow: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  earningsLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '400',
  },
  earningsValue: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  commissionAmount: {
    fontSize: 16,
    color: 'rgba(255, 107, 107, 0.9)',
    fontWeight: '600',
  },
  netEarningsLabelContainer: {
    flex: 1,
  },
  netEarningsLabel: {
    fontSize: 16,
    color: '#00FFA3',
    fontWeight: '600',
  },
  netEarningsSubtext: {
    fontSize: 11,
    color: 'rgba(0, 255, 163, 0.6)',
    marginTop: 2,
  },
  netEarningsValue: {
    fontSize: 20,
    color: '#00FFA3',
    fontWeight: '700',
  },
  savingsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.2)',
  },
  savingsText: {
    color: '#00FFA3',
    fontSize: 14,
    marginLeft: 12,
    fontWeight: '500',
    flex: 1,
  },
  actionsSection: {
    paddingHorizontal: 20,
  },
  upgradeButton: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    width: '100%',
  },
  upgradeButtonGradient: {
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
    ...(Platform.OS === 'ios' && {
      // iOS specific fixes
      backgroundColor: 'transparent',
    }),
  },
  upgradeButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  secondaryActions: {
    backgroundColor: GLASS_BG,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
    overflow: 'hidden',
  },
  secondaryButton: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  secondaryButtonDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  secondaryButtonText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 15,
    fontWeight: '500',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 107, 0.15)',
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 10,
  },
  warningText: {
    color: '#FFFFFF',
    fontSize: 13,
    marginLeft: 10,
    flex: 1,
    fontWeight: '500',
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
