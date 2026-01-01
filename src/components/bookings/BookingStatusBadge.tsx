import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

interface BookingStatusBadgeProps {
  status: string;
}

const getStatusColor = (status: string): string => {
  switch (status) {
    case 'confirmed':
      return '#4CAF50';
    case 'pending_payment':
      return '#FF9800';
    case 'pending_confirmation':
      return '#FFA500'; // Orange for waiting verification
    case 'cancelled':
      return '#F44336';
    case 'rejected':
      return '#F44336';
    case 'completed':
      return '#2196F3';
    default:
      return '#666';
  }
};

const formatStatus = (status: string): string => {
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export const BookingStatusBadge: React.FC<BookingStatusBadgeProps> = ({ status }) => {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  return (
    <Animated.View
      style={[
        styles.badge,
        { backgroundColor: getStatusColor(status), opacity: fadeAnim },
      ]}
    >
      <Text style={styles.statusText} numberOfLines={1}>
        {formatStatus(status)}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    maxWidth: 120,
  },
  statusText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
  },
});

