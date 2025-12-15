// path: SportsHub/src/screens/main/AdjustGroundMapScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { groundsAPI } from '../../api/grounds';

// Note: Install react-native-maps:
// npm install react-native-maps
// For iOS: Add to Podfile and run pod install
// For Android: Add Google Maps API key to AndroidManifest.xml

const { width, height } = Dimensions.get('window');

interface AdjustGroundMapScreenProps {
  navigation: any;
  route: {
    params: {
      groundId: string;
      initialLocation: { lat: number; lng: number };
    };
  };
}

export default function AdjustGroundMapScreen({
  navigation,
  route,
}: AdjustGroundMapScreenProps) {
  const { groundId, initialLocation } = route.params;
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(initialLocation);
  const [mapRegion, setMapRegion] = useState({
    latitude: initialLocation.lat,
    longitude: initialLocation.lng,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });

  const handleMapPress = (event: any) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setLocation({ lat: latitude, lng: longitude });
    setMapRegion({
      ...mapRegion,
      latitude,
      longitude,
    });
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const response = await groundsAPI.setLocation(groundId, location.lat, location.lng);

      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Ground location saved successfully',
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to save location',
        });
      }
    } catch (error: any) {
      console.error('Save location error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to save location',
      });
    } finally {
      setLoading(false);
    }
  };

  // Fallback UI if react-native-maps is not installed
  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Adjust Location</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.mapContainer}>
          <View style={styles.mapPlaceholder}>
            <Icon name="map" size={64} color="#666" />
            <Text style={styles.placeholderText}>
              Map View{'\n'}
              (Install react-native-maps to enable)
            </Text>
            <Text style={styles.coordinatesText}>
              Coordinates:{'\n'}
              Lat: {location.lat.toFixed(6)}{'\n'}
              Lng: {location.lng.toFixed(6)}
            </Text>
          </View>

          {/* Draggable Pin */}
          <View style={styles.pinContainer}>
            <Icon name="location" size={48} color="#00FFA3" />
            <View style={styles.pinShadow} />
          </View>

          <View style={styles.instructions}>
            <Text style={styles.instructionText}>
              Tap on the map to adjust the pin location
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.locationDisplay}>
            <Icon name="location-outline" size={20} color="#00FFA3" />
            <Text style={styles.locationDisplayText}>
              {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <>
                <Text style={styles.saveButtonText}>Save Location</Text>
                <Icon name="checkmark" size={24} color="#000" />
              </>
            )}
          </TouchableOpacity>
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
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: '#999',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
  },
  coordinatesText: {
    color: '#00FFA3',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 24,
    fontFamily: 'monospace',
  },
  pinContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -24,
    marginTop: -48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinShadow: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#00FFA3',
    opacity: 0.3,
    marginTop: -10,
  },
  instructions: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: 12,
    borderRadius: 8,
  },
  instructionText: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
  },
  footer: {
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  locationDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    borderRadius: 8,
  },
  locationDisplayText: {
    color: '#00FFA3',
    fontSize: 14,
    marginLeft: 8,
    fontFamily: 'monospace',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00FFA3',
    padding: 16,
    borderRadius: 12,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
});

