import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api } from '../../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Role Selection Screen - playlio
 * After signup, user selects player or ground owner role
 */
export default function RoleSelectionScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const [loading, setLoading] = useState(false);
  const [loadingRole, setLoadingRole] = useState<'player' | 'ground_owner' | null>(null);
  const routeUserId = (route.params as any)?.userId;

  const handleRoleSelect = async (role: 'player' | 'ground_owner') => {
    setLoading(true);
    setLoadingRole(role);
    try {
      // Get userId from route params or from AsyncStorage
      let userId = routeUserId;
      if (!userId) {
        const storedUser = await AsyncStorage.getItem('user');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          userId = user._id;
        }
      }

      if (!userId) {
        Alert.alert('Error', 'User ID not found. Please sign up again.');
        navigation.replace('Signup');
        setLoading(false);
        return;
      }

      // Update user role in backend
      const response = await api.put('/auth/profile', { role });

      if (response.data.success) {
        // Update stored user data
        const userData = {
          ...response.data.data.user,
          role: role,
        };
        await AsyncStorage.setItem('user', JSON.stringify(userData));

        // Navigate to profile setup based on role
        navigation.replace('ProfileSetup', { role, userId });
      } else {
        Alert.alert('Error', response.data.message || 'Failed to update role');
        setLoading(false);
        setLoadingRole(null);
      }
    } catch (error: any) {
      console.error('Error updating role:', error);
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to update role. Please try again.'
      );
      setLoading(false);
      setLoadingRole(null);
    }
  };

  return (
    <LinearGradient
      // Use UI colors from LoginScreen.js (@file_context_0)
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.content}>
          <Text style={styles.title}>Welcome to Playlio</Text>
          <Text style={styles.subtitle}>Choose your role to get started</Text>

          <View style={styles.roleContainer}>
            {/* Player Card */}
            <TouchableOpacity
              style={[
                styles.roleCard,
                loading && loadingRole === 'player' && styles.roleCardDisabled
              ]}
              onPress={() => handleRoleSelect('player')}
              activeOpacity={0.8}
              disabled={loading}
            >
              <View style={styles.cardContent}>
                <Text style={styles.roleIcon}>⚽</Text>
                <Text style={styles.roleTitle}>Player</Text>
                <Text style={styles.roleDescription}>
                  Book grounds and play your favorite sports
                </Text>
              </View>
              <View style={styles.cardGlow} />
              {loading && loadingRole === 'player' && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator size="large" color="#4F9DED" />
                </View>
              )}
            </TouchableOpacity>

            {/* Ground Owner Card */}
            <TouchableOpacity
              style={[
                styles.roleCard,
                loading && loadingRole === 'ground_owner' && styles.roleCardDisabled
              ]}
              onPress={() => handleRoleSelect('ground_owner')}
              activeOpacity={0.8}
              disabled={loading}
            >
              <View style={styles.cardContent}>
                <Text style={styles.roleIcon}>🏟️</Text>
                <Text style={styles.roleTitle}>Ground Owner</Text>
                <Text style={styles.roleDescription}>
                  List your ground and manage bookings
                </Text>
              </View>
              <View style={styles.cardGlow} />
              {loading && loadingRole === 'ground_owner' && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator size="large" color="#4F9DED" />
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.registerLink}>Login</Text>
            </TouchableOpacity>
          </View> */}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

// Styles adapted to resemble the color palette of LoginScreen.js (see @file_context_0)
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#9cabba',
    textAlign: 'center',
    marginBottom: 40,
  },
  roleContainer: {
    gap: 24,
    marginBottom: 32,
  },
  roleCard: {
    backgroundColor: 'rgba(79, 157, 237, 0.08)', // Slight blue/teal glow
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(79,157,237,0.20)',
    marginBottom: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  roleCardDisabled: {
    opacity: 0.6,
  },
  cardContent: {
    alignItems: 'center',
    zIndex: 1,
  },
  roleIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  roleTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4F9DED',
    marginBottom: 8,
  },
  roleDescription: {
    fontSize: 14,
    color: '#b2c6dd',
    textAlign: 'center',
  },
  cardGlow: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(79,157,237, 0.09)',
    opacity: 0.8,
    zIndex: 0,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(13, 13, 58, 0.20)', // match dark blue/black overlay
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    zIndex: 2,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  registerText: {
    color: '#9cabba',
    fontSize: 14,
  },
  registerLink: {
    color: '#4F9DED',
    fontSize: 14,
    fontWeight: '600',
  },
});

