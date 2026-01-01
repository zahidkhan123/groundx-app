// path: Playlio/src/screens/main/AddGroundLocationScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';

// Note: Install these packages:
// npm install @react-native-community/geolocation react-native-geolocation-service
// For iOS: Add NSLocationWhenInUseUsageDescription to Info.plist
// For Android: Add ACCESS_FINE_LOCATION and ACCESS_COARSE_LOCATION permissions

interface AddGroundLocationScreenProps {
  navigation: any;
  route: {
    params: {
      groundId: string;
    };
  };
}

export default function AddGroundLocationScreen({
  navigation,
  route,
}: AddGroundLocationScreenProps) {
  const { groundId } = route.params;
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'Playlio needs access to your location to set ground coordinates',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          setPermissionGranted(true);
          captureLocation();
        } else {
          Alert.alert(
            'Permission Denied',
            'Location permission is required to set ground coordinates. Please enable it in settings.',
            [
              { text: 'Cancel', style: 'cancel', onPress: () => navigation.goBack() },
              { text: 'Retry', onPress: requestLocationPermission },
            ]
          );
        }
      } else {
        // iOS - Geolocation API handles permission automatically
        setPermissionGranted(true);
        captureLocation();
      }
    } catch (err) {
      console.error('Permission error:', err);
      Alert.alert('Error', 'Failed to request location permission');
    }
  };

  const captureLocation = async () => {
    try {
      setLoading(true);

      let Geolocation;
      if (Platform.OS === 'ios') {
        Geolocation = require('@react-native-community/geolocation').default;
      } else {
        Geolocation = require('react-native-geolocation-service').default;
      }

      Geolocation.getCurrentPosition(
        (position: any) => {
          const { latitude, longitude } = position.coords;
          setLocation({ lat: latitude, lng: longitude });
          setLoading(false);
          // Toast.show({
          //   type: 'success',
          //   text1: 'Location Captured',
          //   text2: 'You can now adjust the pin on the map',
          // });
        },
        (error: any) => {
          console.error('Location error:', error);
          setLoading(false);
          Alert.alert(
            'Location Error',
            'Failed to get your location. Please ensure location services are enabled.',
            [
              { text: 'Cancel', style: 'cancel', onPress: () => navigation.goBack() },
              { text: 'Retry', onPress: captureLocation },
            ]
          );
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        }
      );
    } catch (error: any) {
      console.error('Capture location error:', error);
      setLoading(false);
      Alert.alert('Error', 'Failed to capture location. Please try again.');
    }
  };

  const handleContinue = () => {
    if (!location) {
      Alert.alert('No Location', 'Please capture your location first');
      return;
    }

    navigation.navigate('AdjustGroundMap', {
      groundId,
      initialLocation: location,
    });
  };

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Set Ground Location</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Icon name="location" size={80} color="#00FFA3" />
          </View>

          <Text style={styles.title}>Capture GPS Location</Text>
          <Text style={styles.description}>
            We need your current location to set accurate coordinates for your ground.
            Make sure you're at the ground location.
          </Text>

          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#00FFA3" />
              <Text style={styles.loadingText}>Capturing location...</Text>
            </View>
          )}

          {location && !loading && (
            <View style={styles.locationInfo}>
              <Icon name="checkmark-circle" size={24} color="#00FFA3" />
              <Text style={styles.locationText}>
                Lat: {location.lat.toFixed(6)}, Lng: {location.lng.toFixed(6)}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={captureLocation}
            disabled={loading}
          >
            <Icon name="locate" size={24} color="#000" />
            <Text style={styles.buttonText}>
              {location ? 'Recapture Location' : 'Get GPS Location'}
            </Text>
          </TouchableOpacity>

          {location && (
            <TouchableOpacity
              style={[styles.button, styles.continueButton]}
              onPress={handleContinue}
            >
              <Text style={styles.continueButtonText}>Continue to Map</Text>
              <Icon name="arrow-forward" size={24} color="#000" />
            </TouchableOpacity>
          )}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  loadingContainer: {
    alignItems: 'center',
    marginVertical: 24,
  },
  loadingText: {
    color: '#00FFA3',
    marginTop: 12,
    fontSize: 14,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  locationText: {
    color: '#00FFA3',
    marginLeft: 12,
    fontSize: 14,
    fontFamily: 'monospace',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00FFA3',
    padding: 16,
    borderRadius: 12,
    width: '100%',
    marginBottom: 16,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  continueButton: {
    backgroundColor: '#FFFFFF',
  },
  continueButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
});

