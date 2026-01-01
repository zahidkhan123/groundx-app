import React, { useRef, useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation, CommonActions } from '@react-navigation/native';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  useColorScheme,
  Animated,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTabBarVisibility } from '../context/TabBarVisibilityContext';
import { useAuth } from '../context/AuthContext';
import { getAppConfig } from '../services/appConfig';
import SplashScreen from '../screens/auth/SplashScreen';
import OnboardingScreen from '../screens/auth/OnboardingScreen';
import LocationSelectionScreen from '../screens/auth/LocationSelectionScreen';
import InterestSelectionScreen from '../screens/auth/InterestSelectionScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import RoleSelectionScreen from '../screens/auth/RoleSelectionScreen';
import ProfileSetupScreen from '../screens/auth/ProfileSetupScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';
import GroundReviewsScreen from '../screens/reviews/GroundReviewsScreen';
import OTPVerificationScreen from '../screens/auth/OTPVerificationScreen';
import HomeScreen from '../screens/main/HomeScreen';
import { HomeScreenV2 } from '../screens/main/HomeScreenV2';
import { HomeScreenV3 } from '../screens/main/HomeScreenV3';
import CreatePostScreen from '../screens/main/CreatePostScreen';
import MessagesScreen from '../screens/main/MessagesScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import GroundsListScreen from '../screens/main/GroundsListScreen';
import MyBookingsScreen from '../screens/main/MyBookingsScreen';
import EditProfileScreen from '../screens/main/EditProfileScreen.tsx';
import AppSettingsScreen from '../screens/main/AppSettingsScreen.tsx';
import HelpFeedbackScreen from '../screens/main/HelpFeedbackScreen.tsx';
import PrivacyPolicyScreen from '../screens/main/PrivacyPolicyScreen.tsx';
import TermsConditionsScreen from '../screens/main/TermsConditionsScreen.tsx';
import FeedbackScreen from '../screens/main/FeedbackScreen.tsx';
import PackagesScreen from '../screens/main/PackagesScreen';
import MyCreditsScreen from '../screens/main/MyCreditsScreen';
import UpgradeAdScreen from '../screens/main/UpgradeAdScreen';
import PlanOverviewScreen from '../screens/main/PlanOverviewScreen';
import PlanComparisonScreen from '../screens/main/PlanComparisonScreen';
import PlansCarouselScreen from '../screens/main/PlansCarouselScreen';
import PlanDetailsScreen from '../screens/main/PlanDetailsScreen';
import PaymentScreen from '../screens/main/PaymentScreen';
import EarningsScreen from '../screens/main/EarningsScreen';
import AnalyticsDashboardScreen from '../screens/main/AnalyticsDashboardScreen';
import GroundDetailScreen from '../screens/main/GroundDetailScreen';
import BookingFlowScreen from '../screens/main/BookingFlowScreen';
import OwnerDashboardScreen from '../screens/main/OwnerDashboardScreen';
import OwnerBookingsScreen from '../screens/main/OwnerBookingsScreen';
import BookingDetailScreen from '../screens/main/BookingDetailScreen';
import CreateGroundScreen from '../screens/main/CreateGroundScreen';
import EditGroundScreen from '../screens/main/EditGroundScreen';
import OwnerGroundsScreen from '../screens/main/OwnerGroundsScreen';
import PricingManagementScreen from '../screens/main/PricingManagementScreen';
import { VerificationScreen } from '../screens/main/VerificationScreen';
import MarketplaceHomeScreen from '../screens/main/MarketplaceHomeScreen';
import ServicesHomeScreen from '../screens/main/ServicesHomeScreen';
import BuildNewGroundFlowScreen from '../screens/main/BuildNewGroundFlowScreen';
import MaintainGroundFlowScreen from '../screens/main/MaintainGroundFlowScreen';
import ServiceRequestSuccessScreen from '../screens/main/ServiceRequestSuccessScreen';
import UserReviewsScreen from '../screens/reviews/UserReviewsScreen';
import OwnerReviewsScreen from '../screens/reviews/OwnerReviewsScreen';
import MyFavoritesScreen from '../screens/main/MyFavoritesScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ---------- HEARTBEAT O BALL LOGO COMPONENT ----------
// This component animates the "O" in "playlio" like a heartbeat (scale up and down)
// and keeps the option to "blink" (opacity fade in/out) as well as the classic sequential/random asset change

const BALL_ASSETS = [
  require('../assets/images/final1.png'),
  require('../assets/images/final2.png'),
  require('../assets/images/final3.png'),
  require('../assets/images/final4.png'),
  require('../assets/images/final5.png'),
  require('../assets/images/final6.png'),
  require('../assets/images/final7.png'),
  require('../assets/images/final8.png'),
  require('../assets/images/final9.png'),
  require('../assets/images/final10.png'),
];

// CONFIGURABLE
const BOUNCE_INTERVAL = 1000; // ms for how often the ball asset changes (and heartbeat)
const BALL_SIZE = 18; // px (matches font height)
const RANDOM_BOUNCE = false; // set true for random assets, false for sequential

// Animation types
const MODE_HEARTBEAT = 'heartbeat'; // scale animation
const MODE_BLINK = 'blink'; // opacity animation

/**
 * BouncingOBall - animates the O in playlio as a ball,
 * supports "heartbeat" (scale), "blink" (opacity flicker), sequential/random assets.
 * Use: <BouncingOBall animationMode="heartbeat|blink" .../>
 */
const AnimatedImage = Animated.createAnimatedComponent(Image);

const BouncingOBall = ({
  bounceInterval = BOUNCE_INTERVAL,
  ballSize = BALL_SIZE,
  randomBounce = RANDOM_BOUNCE,
  animationMode = MODE_HEARTBEAT, // "heartbeat" by default
  style,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const lastIdxRef = useRef(0);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const isMounted = useRef(true);

  // Heartbeat (scale up, then down, like pulse) animation
  useEffect(() => {
    if (animationMode !== MODE_HEARTBEAT) return;
    isMounted.current = true;
    scaleAnim.setValue(1);
    const pulseUp = Animated.timing(scaleAnim, {
      toValue: 1.25,
      duration: bounceInterval * 0.4,
      easing: Animated.Easing ? Animated.Easing.inOut(Animated.Easing.ease) : undefined,
      useNativeDriver: true,
    });

    const pulseDown = Animated.timing(scaleAnim, {
      toValue: 1,
      duration: bounceInterval * 0.6,
      easing: Animated.Easing ? Animated.Easing.inOut(Animated.Easing.ease) : undefined,
      useNativeDriver: true,
    });

    const loop = Animated.loop(
      Animated.sequence([
        pulseUp,
        pulseDown,
      ])
    );
    loop.start();

    return () => {
      isMounted.current = false;
      scaleAnim.stopAnimation();
    };
    // eslint-disable-next-line
  }, [animationMode, bounceInterval, scaleAnim]);

  // Blink animation (opacity fade in/out)
  useEffect(() => {
    if (animationMode !== MODE_BLINK) return;
    isMounted.current = true;
    opacityAnim.setValue(1);

    const fadeOut = Animated.timing(opacityAnim, {
      toValue: 0.35,
      duration: bounceInterval * 0.4,
      easing: Animated.Easing ? Animated.Easing.inOut(Animated.Easing.ease) : undefined,
      useNativeDriver: true,
    });
    const fadeIn = Animated.timing(opacityAnim, {
      toValue: 1,
      duration: bounceInterval * 0.6,
      easing: Animated.Easing ? Animated.Easing.inOut(Animated.Easing.ease) : undefined,
      useNativeDriver: true,
    });
    const loop = Animated.loop(
      Animated.sequence([
        fadeOut,
        fadeIn,
      ])
    );
    loop.start();

    return () => {
      isMounted.current = false;
      opacityAnim.stopAnimation();
    };
    // eslint-disable-next-line
  }, [animationMode, bounceInterval, opacityAnim]);

  // Ball asset timer/sequential/random (for both modes)
  useEffect(() => {
    isMounted.current = true;
    const timer = setInterval(() => {
      if (!isMounted.current) return;
      setActiveIdx(prev => {
        let next;
        if (!randomBounce) {
          next = (prev + 1) % BALL_ASSETS.length;
        } else {
          do {
            next = Math.floor(Math.random() * BALL_ASSETS.length);
          } while (next === lastIdxRef.current);
        }
        lastIdxRef.current = next;
        return next;
      });
    }, bounceInterval);
    return () => {
      isMounted.current = false;
      clearInterval(timer);
    };
  }, [bounceInterval, randomBounce]);

  // Select animation style according to mode
  const animatedStyle =
    animationMode === MODE_HEARTBEAT
      ? {
          transform: [{ scale: scaleAnim }],
        }
      : animationMode === MODE_BLINK
      ? {
          opacity: opacityAnim,
        }
      : {};

  return (
    <AnimatedImage
      source={BALL_ASSETS[activeIdx]}
      style={[
        {
          width: ballSize,
          height: ballSize,
          marginLeft: 0,
          marginRight: 0,
          marginBottom: 5,
          alignSelf: 'center',
        },
        animatedStyle,
        style,
      ]}
      resizeMode="contain"
      pointerEvents="none"
      accessibilityLabel="Animated Heartbeat/Blinking Sports Ball Logo"
    />
  );
};

// ------------ Custom header ------------

const headerStyles = StyleSheet.create({
  headerContainer: {
    paddingBottom: 0,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
    minHeight: 44,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    // Center logo+name more precisely
    minHeight: 30,
  },
  brandText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 2,
    fontFamily: 'System', // you may want to customize for branding
    marginLeft: 6,
  },
  playliText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 28,
    letterSpacing: 1.5,
    fontFamily: 'System',
    flexDirection: 'row',
    alignItems: 'center',
    // No marginLeft, as we'll use logo+row block
  },
  logo: {
    resizeMode: 'contain',
    width: 35,
    height: 35,
    marginRight:5,
  },
});

const CustomHeader = ({ navigation }) => {
  const [logoAnimationMode, setLogoAnimationMode] = useState(MODE_HEARTBEAT);

  // Fetch logo blinking config from backend
  useEffect(() => {
    const loadLogoConfig = async () => {
      try {
        const config = await getAppConfig();
        const logoBlinking = config?.uiSettings?.logoBlinking;
        console.log('logoBlinking', logoBlinking);
        console.log('config', config);
        // Map backend config to animation mode
        if (logoBlinking === 'blink') {
          setLogoAnimationMode(MODE_BLINK);
        } else if (logoBlinking === 'heartbeat') {
          setLogoAnimationMode(MODE_HEARTBEAT);
        } else if (logoBlinking === 'none') {
          setLogoAnimationMode(null); // No animation
        } else {
          // Default to heartbeat if not specified
          setLogoAnimationMode(MODE_HEARTBEAT);
        }
      } catch (error) {
        console.error('Error loading logo config:', error);
        // Default to heartbeat on error
        setLogoAnimationMode(MODE_HEARTBEAT);
      }
    };

    loadLogoConfig();
  }, []);

  // "playli" + Animated O Ball + "o"
  // Optionally, show logo PNG left of text
  return (
    <SafeAreaView style={headerStyles.headerContainer} edges={['top']}>
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={headerStyles.headerContent}>
          <View style={headerStyles.logoRow}>
            {/* Optional: small Playlio logo PNG left */}
            <Image
              source={require('../assets/images/playli.png')}
              style={headerStyles.logo}
              width={60}
              height={40}
            />
            {/* Ball takes place of the O in playlio, animationMode from backend config */}
            {logoAnimationMode ? (
              <BouncingOBall
                bounceInterval={BOUNCE_INTERVAL}
                ballSize={BALL_SIZE}
                randomBounce={RANDOM_BOUNCE}
                animationMode={logoAnimationMode}
                style={{ marginLeft: -1, marginRight: 5 }}
              />
            ) : (
              <Image
                source={BALL_ASSETS[0]}
                style={[
                  {
                    width: BALL_SIZE,
                    height: BALL_SIZE,
                    marginLeft: -1,
                    marginRight: 5,
                    alignSelf: 'center',
                  },
                ]}
                resizeMode="contain"
                pointerEvents="none"
              />
            )}
          </View>

          <TouchableOpacity>
            <Icon name="notifications-outline" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

const AuthStack = ({ initialRouteName }) => {
  // Get user from auth context to pass userId to RoleSelection if needed
  const { user } = useAuth();
  
  return (
    <Stack.Navigator 
      screenOptions={{ headerShown: false, }}
      initialRouteName={initialRouteName || 'Splash'}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen 
        name="RoleSelection" 
        component={RoleSelectionScreen}
        initialParams={user?._id ? { userId: user._id } : undefined}
      />
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      {/* Old screens - kept for backward compatibility */}
      {/* <Stack.Screen name="LocationSelection" component={LocationSelectionScreen} /> */}
      {/* <Stack.Screen name="InterestSelection" component={InterestSelectionScreen} /> */}
      {/* <Stack.Screen name="Register" component={RegisterScreen1} /> */}
      {/* <Stack.Screen name="Register2" component={RegisterScreen2} /> */}
      <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} /> 
    </Stack.Navigator>
  );
};

// Colors for greenish active states for icons/text
const GREEN_ACTIVE_GRADIENT = ['#00FFA3', '#0aff81', '#11998e'];
const GREEN_ACTIVE_SOLID = '#00FFA3';

const CustomTabBar = ({ state, descriptors, navigation }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'light';
  const { isVisible } = useTabBarVisibility();
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: isVisible ? 0 : 150,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isVisible, translateY]);

  const tabStyles = styles(isDark);
  const animatedStyles = {
    transform: [{ translateY }],
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  };

  return (
    <Animated.View style={animatedStyles}>
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <SafeAreaView
          edges={['bottom']}
          style={[tabStyles.safeArea, { backgroundColor: 'transparent' }]}
        >
          <View style={tabStyles.tabContainer}>
            {state.routes.map((route, index) => {
              const { options } = descriptors[route.key];
              const label =
                options.tabBarLabel !== undefined
                  ? options.tabBarLabel
                  : options.title !== undefined
                  ? options.title
                  : route.name;

              const isFocused = state.index === index;

              const onPress = () => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                });

                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              };

              if (route.name === 'Create') {
                // Center button: Use a greenish gradient.
                return (
                  <TouchableOpacity
                    key={route.key}
                    onPress={onPress}
                    style={tabStyles.centerButtonContainer}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={GREEN_ACTIVE_GRADIENT}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={[
                        tabStyles.centerButton,
                        isFocused && tabStyles.centerButtonFocused,
                      ]}
                    >
                      <Icon
                        name="add-circle"
                        size={50}
                        color={isDark ? '#000' : '#000'}
                      />
                    </LinearGradient>
                  </TouchableOpacity>
                );
              }

              let iconName = 'ellipse-outline';
              if (route.name === 'Home')
                iconName = isFocused ? 'home' : 'home-outline';
              else if (route.name === 'Grounds')
                iconName = isFocused ? 'football' : 'football-outline';
              else if (route.name === 'OwnerDashboard')
                iconName = isFocused ? 'grid' : 'grid-outline';
              else if (route.name === 'Services')
                iconName = isFocused ? 'cube' : 'cube-outline';
              else if (route.name === 'Bookings')
                iconName = isFocused ? 'calendar' : 'calendar-outline';
              else if (route.name === 'Profile')
                iconName = isFocused ? 'person' : 'person-outline';

              const activeGreen = GREEN_ACTIVE_SOLID;
              const inactiveGray = isDark ? '#b0b0b0' : '#b0b0b0';

              return (
                <TouchableOpacity
                  key={route.key}
                  onPress={onPress}
                  style={tabStyles.tabButton}
                  accessibilityRole="button"
                  accessibilityState={isFocused ? { selected: true } : {}}
                  accessibilityLabel={options.tabBarAccessibilityLabel}
                  testID={options.tabBarTestID}
                  activeOpacity={0.8}
                >
                  <Icon
                    name={iconName}
                    size={24}
                    color={isFocused ? activeGreen : inactiveGray}
                  />
                  <Text
                    style={[
                      tabStyles.tabLabel,
                      isFocused && tabStyles.tabLabelFocused,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </SafeAreaView>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = isDark =>
  StyleSheet.create({
    safeArea: {
      backgroundColor: isDark ? '#181A20' : '#ffffff',
    },
    tabContainer: {
      flexDirection: 'row',
      height: 60,
      backgroundColor: 'transparent',
      borderTopWidth: 1,
      borderTopColor: isDark ? '#232337' : '#222233',
      paddingTop: 4,
      paddingBottom: 4,
    },
    tabButton: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 4,
    },
    tabLabel: {
      fontSize: 11,
      fontWeight: '600',
      color: isDark ? '#b0b0b0' : '#b0b0b0',
      marginTop: 2,
    },
    tabLabelFocused: {
      color: GREEN_ACTIVE_SOLID,
      fontWeight: '700',
    },
    centerButtonContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
      top: -2,
    },
    centerButton: {
      width: 56,
      height: 56,
      borderRadius: 28,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 8,
      shadowColor: '#000',
      backgroundColor: 'red',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
    },
    centerButtonFocused: {},
  });

const renderTabBar = props => <CustomTabBar {...props} />;

const MainTabs = () => {
  const { user } = useAuth();
  const isGroundOwner = user?.role === 'ground_owner';

  return (
    <Tab.Navigator
      tabBar={renderTabBar}
      screenOptions={{
        headerShown: false,
      }}
    >
      {!isGroundOwner && (
      <Tab.Screen
        name="Home"
        component={HomeScreenV3}
        options={{ tabBarLabel: 'Home' }}
      />
      )}
      {isGroundOwner ? (
        <>
        <Tab.Screen
          name="OwnerDashboard"
          component={OwnerDashboardScreen}
          options={{ tabBarLabel: 'Dashboard' }}
        />
        <Tab.Screen
        name="Services"
        component={ServicesHomeScreen}
        options={{ tabBarLabel: 'Services' }}
      />
      </>
      ) : (
        <Tab.Screen
          name="Grounds"
          component={GroundsListScreen}
          options={{ tabBarLabel: 'Grounds' }}
        />
      )}
      <Tab.Screen
        name="Create"
        component={CreatePostScreen}
        options={{ tabBarLabel: '' }}
      />
      <Tab.Screen
        name="Bookings"
        component={MyBookingsScreen}
        options={{ tabBarLabel: 'Bookings' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

const MainStack = () => (
  <Stack.Navigator
    screenOptions={{
      header: CustomHeader,
      contentStyle: { backgroundColor: 'transparent' },
      animation: 'slide_from_right',
    }}
  >
    <Stack.Screen name="MainTabs" component={MainTabs} />
    <Stack.Screen name="HomeV2" component={HomeScreenV2} />
    <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ headerShown: false }} />
    <Stack.Screen name="AppSettings" component={AppSettingsScreen} options={{ headerShown: false }} />
    <Stack.Screen name="HelpFeedback" component={HelpFeedbackScreen} options={{ headerShown: false }} />
    <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} options={{ headerShown: false }} />
    <Stack.Screen name="TermsConditions" component={TermsConditionsScreen} options={{ headerShown: false }} />
    <Stack.Screen name="Feedback" component={FeedbackScreen} options={{ headerShown: false }} />
    <Stack.Screen
      name="Packages"
      component={PackagesScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="MyCredits"
      component={MyCreditsScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="UpgradeAd"
      component={UpgradeAdScreen}
      options={{ headerShown: false }}
    />
    {/* Ground Booking Screens */}
    <Stack.Screen
      name="GroundsList"
      component={GroundsListScreen}
      options={{ headerShown: true }}
    />
    <Stack.Screen
      name="GroundDetail"
      component={GroundDetailScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="BookingFlow"
      component={BookingFlowScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="MyBookings"
      component={MyBookingsScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="MyFavorites"
      component={MyFavoritesScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="OwnerDashboard"
      component={OwnerDashboardScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="CreateGround"
      component={CreateGroundScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="EditGround"
      component={EditGroundScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="PricingManagement"
      component={PricingManagementScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="OwnerGrounds"
      component={OwnerGroundsScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="OwnerBookingsScreen"
      component={OwnerBookingsScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="BookingDetail"
      component={BookingDetailScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="Verification"
      component={VerificationScreen}
      options={{ headerShown: false }}
    />
    {/* Plan Screens */}
    <Stack.Screen
      name="PlanOverview"
      component={PlanOverviewScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="PlanComparison"
      component={PlanComparisonScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="PlansCarousel"
      component={PlansCarouselScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="PlanDetails"
      component={PlanDetailsScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="Payment"
      component={PaymentScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="Earnings"
      component={EarningsScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="AnalyticsDashboard"
      component={AnalyticsDashboardScreen}
      options={{ headerShown: false }}
    />
    {/* Service Request Screens */}
    <Stack.Screen
      name="BuildNewGroundFlow"
      component={BuildNewGroundFlowScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="MaintainGroundFlow"
      component={MaintainGroundFlowScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="ServiceRequestSuccess"
      component={ServiceRequestSuccessScreen}
      options={{ headerShown: false }}
    />
    {/* Review Screens */}
    <Stack.Screen
      name="UserReviews"
      component={UserReviewsScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="OwnerReviews"
      component={OwnerReviewsScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="GroundReviews"
      component={GroundReviewsScreen}
      options={{ headerShown: false }}
    />
  </Stack.Navigator>
);

const RootNavigator = () => {
  const navigation = useNavigation();
  const { isAuthenticated, loading, user } = useAuth();
  const hasNavigatedToOTPRef = useRef(false);
  const hasNavigatedToRoleSelectionRef = useRef(false);
  const lastUserIdRef = useRef(null);

  // Reset refs when user changes (new login)
  useEffect(() => {
    if (user?._id !== lastUserIdRef.current) {
      hasNavigatedToOTPRef.current = false;
      hasNavigatedToRoleSelectionRef.current = false;
      lastUserIdRef.current = user?._id || null;
    }
  }, [user?._id]);

  useEffect(() => {
    if (!loading && isAuthenticated && user && !hasNavigatedToOTPRef.current) {
      // Only require OTP verification for local (email/password) users
      // Social login users (Google/Apple/Facebook) are already verified by their providers
      const isLocalProvider = user.provider === 'local' || !user.provider;
      const isUnverified = user.isVerified === false;
      
      // Only show OTP for local provider users who are not verified
      // Social login users skip OTP and go directly to role selection/profile setup
      if (isLocalProvider && isUnverified) {
        hasNavigatedToOTPRef.current = true;
        hasNavigatedToRoleSelectionRef.current = false;
        
        setTimeout(() => {
          try {
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'OTPVerification', params: { email: user.email } }],
              })
            );
          } catch (error) {
            console.error('Navigation error:', error);
          }
        }, 300);
      }
    }
    
    // Reset OTP ref when user logs out or becomes verified
    if (!isAuthenticated || (user && user.isVerified === true)) {
      hasNavigatedToOTPRef.current = false;
    }
  }, [loading, isAuthenticated, user, navigation]);

  useEffect(() => {
    if (!loading && isAuthenticated && user && !hasNavigatedToRoleSelectionRef.current) {
      const isVerified = user.isVerified === true;
      const isProfileIncomplete = user.isProfileCompleted === false;
      
      // Only navigate to role selection if user is verified AND profile is incomplete
      // This ensures OTP verification happens first for unverified users
      if (isVerified && isProfileIncomplete) {
        hasNavigatedToRoleSelectionRef.current = true;
        
        setTimeout(() => {
          try {
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ 
                  name: 'RoleSelection', 
                  params: { userId: user._id || user.id } 
                }],
              })
            );
          } catch (error) {
            console.error('Navigation to RoleSelection error:', error);
          }
        }, 300);
      }
    }
    
    // Reset role selection ref when user logs out, profile is completed, or user is not verified
    if (!isAuthenticated || (user && user.isProfileCompleted === true) || (user && user.isVerified === false)) {
      hasNavigatedToRoleSelectionRef.current = false;
    }
  }, [loading, isAuthenticated, user, navigation]);

  if (loading) {
    return null;
  }

  // Only require OTP for local provider users who are not verified
  // Social login users (Google/Apple/Facebook) skip OTP verification
  const isLocalProvider = user?.provider === 'local' || !user?.provider;
  const isUnverified = user?.isVerified === false;
  const isVerified = user?.isVerified === true;
  const isProfileIncomplete = user?.isProfileCompleted === false;
  
  // User needs OTP if: authenticated, local provider, and not verified
  const needsOTP = isAuthenticated && isLocalProvider && isUnverified;
  
  // User needs profile setup if: authenticated, verified, and profile incomplete
  const needsProfileSetup = isAuthenticated && isVerified && isProfileIncomplete;
  
  // Show main stack if: authenticated, doesn't need OTP, and doesn't need profile setup
  const shouldShowMainStack = isAuthenticated && !needsOTP && !needsProfileSetup;
  const shouldShowAuthStack = !isAuthenticated || needsOTP || needsProfileSetup;

  let authStackInitialRoute = 'Splash';
  
  if (isAuthenticated && user) {
    if (needsOTP) {
      authStackInitialRoute = 'OTPVerification';
    } else if (needsProfileSetup) {
      authStackInitialRoute = 'RoleSelection';
    }
  }

  return (
    <>
      {shouldShowMainStack ? (
        <MainStack />
      ) : shouldShowAuthStack ? (
        <AuthStack initialRouteName={authStackInitialRoute} />
      ) : null}
    </>
  );
};

export default RootNavigator;
