import React from 'react';
import { View, StyleSheet } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

export const VerifiedBadge = ({ size = 'md', style }) => {
  const sizeStyles = {
    sm: { width: 14, height: 14 },
    md: { width: 18, height: 18 },
    lg: { width: 22, height: 22 },
  };

  // WhatsApp-style verified badge: filled checkmark circle in WhatsApp green
  // WhatsApp uses #25D366 for verified badges
  return (
    <View style={[styles.container, sizeStyles[size], style]}>
      <Ionicons 
        name="checkmark-circle" 
        size={sizeStyles[size].width} 
        color="#25D366" // WhatsApp green (#25D366)
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    // Spacing handled by parent flex gap, like WhatsApp
  },
});

