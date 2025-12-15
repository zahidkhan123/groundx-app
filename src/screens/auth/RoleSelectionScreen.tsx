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
import { useNavigation, useRoute } from '@react-navigation/native';
import { api } from '../../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Role Selection Screen - groundlyx
 * After signup, user selects player or ground owner role
 */
export default function RoleSelectionScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const [loading, setLoading] = useState(false);
  const routeUserId = (route.params as any)?.userId;

  const handleRoleSelect = async (role: 'player' | 'ground_owner') => {
    setLoading(true);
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
      }
    } catch (error: any) {
      console.error('Error updating role:', error);
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to update role. Please try again.'
      );
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.content}>
        <Text style={styles.title}>Welcome to groundlyx</Text>
        <Text style={styles.subtitle}>Choose your role to get started</Text>

        <View style={styles.roleContainer}>
          {/* Player Card */}
          <TouchableOpacity
            style={[styles.roleCard, loading && styles.roleCardDisabled]}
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
          </TouchableOpacity>

          {/* Ground Owner Card */}
          <TouchableOpacity
            style={[styles.roleCard, loading && styles.roleCardDisabled]}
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
            {loading && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color="#00ff7f" />
              </View>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.loginLink}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.loginLinkText}>
            Already have an account? <Text style={styles.loginLinkBold}>Login</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#00ff7f',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 48,
  },
  roleContainer: {
    gap: 24,
    marginBottom: 32,
  },
  roleCard: {
    backgroundColor: 'rgba(0, 255, 127, 0.1)',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 127, 0.3)',
    position: 'relative',
    overflow: 'hidden',
  },
  cardContent: {
    alignItems: 'center',
    zIndex: 1,
  },
  cardGlow: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 255, 127, 0.2)',
    opacity: 0.5,
  },
  roleIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  roleTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00ff7f',
    marginBottom: 8,
  },
  roleDescription: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
  loginLink: {
    marginTop: 24,
  },
  loginLinkText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  loginLinkBold: {
    color: '#00ff7f',
    fontWeight: 'bold',
  },
  roleCardDisabled: {
    opacity: 0.6,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
});

