import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import verificationService from '../services/verificationService';

export const VerificationBanner = ({ navigation, onVerifyPress }) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const [stats, setStats] = useState({ verifiedCount: 54, remainingSlots: 46 });

  useEffect(() => {
    loadDismissedState();
    loadStats();
  }, []);

  const loadDismissedState = async () => {
    try {
      const dismissed = await AsyncStorage.getItem(
        'verificationBannerDismissed',
      );
      if (dismissed === 'true') {
        setIsDismissed(true);
      }
    } catch (error) {
      console.error('Error loading dismissed state:', error);
    }
  };

  const loadStats = async () => {
    try {
      const result = await verificationService.getStats();
      if (result.success && result.data) {
        setStats({
          verifiedCount: result.data.verifiedCount || 54,
          remainingSlots: result.data.remainingSlots || 46,
        });
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleDismiss = async () => {
    try {
      await AsyncStorage.setItem('verificationBannerDismissed', 'true');
      setIsDismissed(true);
    } catch (error) {
      console.error('Error saving dismissed state:', error);
    }
  };

  const handleVerifyPress = () => {
    if (onVerifyPress) {
      onVerifyPress();
    } else if (navigation) {
      navigation.navigate('Verification');
    }
  };

  if (isDismissed) return null;

  return (
    <LinearGradient
      colors={[
        'rgba(0, 255, 255, 0.1)',
        'rgba(57, 255, 20, 0.1)',
        'rgba(0, 255, 255, 0.1)',
      ]}
      style={styles.container}
    >
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <View style={styles.headerRow}>
            <Ionicons name="checkmark-circle" size={16} color="#00FFFF" />
            <Text style={styles.title}>Get Verified</Text>
          </View>
          <Text style={styles.message} numberOfLines={2}>
            Get verified to sell faster, buy smarter, and unlock exclusive
            opportunities.
          </Text>
          <Text style={styles.counter}>
            {stats.verifiedCount} verified — {stats.remainingSlots} spots left
          </Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.verifyButton}
            onPress={handleVerifyPress}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#00FFFF', '#00FFFF']}
              style={styles.verifyButtonGradient}
            >
              <Text style={styles.verifyButtonText}>Verify</Text>
              <Ionicons name="arrow-forward" size={14} color="#000000" />
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleDismiss}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 255, 255, 0.3)',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  textContainer: {
    flex: 1,
    gap: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  message: {
    color: '#FFFFFF',
    fontSize: 11,
    lineHeight: 14,
  },
  counter: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 10,
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verifyButton: {
    borderRadius: 6,
    overflow: 'hidden',
  },
  verifyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6, // <--- Added padding here for better button appearance
    paddingVertical: 6, // <--- Added padding here for better button appearance
    gap: 4,
  },
  verifyButtonText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '700',
    paddingVertical: 4, // <--- Optional: adds some vertical space
    paddingHorizontal: 4, // <--- Optional
  },
  closeButton: {
    padding: 2,
  },
});
