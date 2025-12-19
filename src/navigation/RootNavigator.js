import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  useColorScheme,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTabBarVisibility } from '../context/TabBarVisibilityContext';
import { useAuth } from '../context/AuthContext';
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
// Old screens - kept for backward compatibility if needed
// import RegisterScreen1 from '../screens/auth/RegisterScreen1';
// import RegisterScreen2 from '../screens/auth/RegisterScreen2';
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
// Plan screens
import PlanOverviewScreen from '../screens/main/PlanOverviewScreen';
import PlanComparisonScreen from '../screens/main/PlanComparisonScreen';
import PlansCarouselScreen from '../screens/main/PlansCarouselScreen';
import PlanDetailsScreen from '../screens/main/PlanDetailsScreen';
import PaymentScreen from '../screens/main/PaymentScreen';
import EarningsScreen from '../screens/main/EarningsScreen';
// Ground Booking Screens
// import GroundsListScreen from '../screens/main/GroundsListScreen';
import GroundDetailScreen from '../screens/main/GroundDetailScreen';
import BookingFlowScreen from '../screens/main/BookingFlowScreen';
// import MyBookingsScreen from '../screens/main/MyBookingsScreen';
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

const headerStyles = StyleSheet.create({
  headerContainer: {
    // backgroundColor: '#111418', // Remove background, set by gradient below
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
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  icon: {
    color: '#fff',
    fontSize: 20,
  },
  welcomeContainer: {
    paddingHorizontal: 8,
    paddingTop: 0,
  },
  welcomeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});

const CustomHeader = ({ navigation }) => {
  const user = { name: 'Zahid' };

  return (
    <SafeAreaView style={headerStyles.headerContainer} edges={['top']}>
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={headerStyles.headerContent}>
          <Text style={headerStyles.title}>groundlyx</Text>
          <TouchableOpacity>
            <Icon name="notifications-outline" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
        {/* {user?.name && (
          <View style={headerStyles.welcomeContainer}>
            <Text style={headerStyles.welcomeText}>Welcome, {user.name}!</Text>
          </View>
        )} */}
      </LinearGradient>
    </SafeAreaView>
  );
};

const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Splash" component={SplashScreen} />
    <Stack.Screen name="Onboarding" component={OnboardingScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Signup" component={SignupScreen} />
    <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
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

// Colors for greenish active states for icons/text
const GREEN_ACTIVE_GRADIENT = ['#00FFA3', '#0aff81', '#11998e'];
const GREEN_ACTIVE_SOLID = '#00FFA3';

const CustomTabBar = ({ state, descriptors, navigation }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'light';
  const { isVisible } = useTabBarVisibility();
  const translateY = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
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
                        color={isDark ? '#000' : '#fff'}
                      />
                    </LinearGradient>
                  </TouchableOpacity>
                );
              }

              // Assign icon names per tab and use filled icons when focused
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

              // Greenish color for active tab, gray/neutral for inactive
              const activeGreen = GREEN_ACTIVE_SOLID;
              const inactiveGray = isDark ? '#b0b0b0' : 'gray';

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
      backgroundColor: 'transparent', // Use transparent so gradient shows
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
      color: isDark ? '#b0b0b0' : 'gray',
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
      // backgroundColor: isDark ? '#3a3a48' : 'gray', // Replaced by LinearGradient, keep as fallback just in case
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
    },
    centerButtonFocused: {
      // backgroundColor: isDark ? '#181A20' : 'black', // Replaced by LinearGradient
    },
  });

// Wrapper function for CustomTabBar to avoid component definition during render
const renderTabBar = props => <CustomTabBar {...props} />;

// Main tab navigator using custom tab bar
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
      options={{ headerShown: false }}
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
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return null; // Or a loading screen, you can replace with your spinner.
  }

  return isAuthenticated ? <MainStack /> : <AuthStack />;
};

export default RootNavigator;
