/**
 * Playlio App
 * @format
 */

import React from 'react';
import { StatusBar, useColorScheme, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from './src/context/AuthContext';
import { TabBarVisibilityProvider } from './src/context/TabBarVisibilityContext';
import RootNavigator from './src/navigation/RootNavigator';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { useAppUpdate } from './src/hooks/useAppUpdate';
import UpdateBottomSheet from './src/components/UpdateBottomSheet';

// Ensure vector icon font is loaded (fixes missing icons on some setups)
Ionicons.loadFont();

// Initialize geolocation for backward compatibility with browser-style API
// This allows code using navigator.geolocation to work seamlessly
// Required for both iOS and Android when using @react-native-community/geolocation
try {
  const Geolocation = require('@react-native-community/geolocation').default;
  
  // Configure geolocation for React Native
  // This is recommended for better control and Android compatibility
  Geolocation.setRNConfiguration({
    skipPermissionRequests: false,
    authorizationLevel: 'whenInUse', // or 'always' if needed
  });
  
  // Polyfill navigator.geolocation for cross-platform compatibility
  // This allows code using navigator.geolocation to work seamlessly
  // @ts-ignore - navigator may not be defined in React Native TypeScript context
  if (typeof navigator !== 'undefined' && navigator && !navigator.geolocation) {
    // @ts-ignore
    navigator.geolocation = Geolocation;
  }
  
  console.log('Geolocation initialized successfully for', Platform.OS);
} catch (error) {
  console.warn('Failed to initialize geolocation:', error);
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const {
    showUpdateDialog,
    versionInfo,
    handleUpdate,
    handleLater,
  } = useAppUpdate();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <AuthProvider>
          <TabBarVisibilityProvider>
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
          </TabBarVisibilityProvider>
        </AuthProvider>
        <Toast />
        <UpdateBottomSheet
          visible={showUpdateDialog}
          onUpdate={handleUpdate}
          onLater={handleLater}
          title="Update Available"
          message={
            versionInfo
              ? `A new version (${versionInfo.latestVersion}) is available. Your current version is ${versionInfo.currentVersion}. Please update to continue using the app with the latest features and improvements.`
              : 'A new version of the app is available. Please update to continue using the app with the latest features and improvements.'
          }
          updateButtonText="Update Now"
          laterButtonText="Later"
          isRequired={false} // Set to true if you want to force updates
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
