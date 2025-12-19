import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface ProfileMenuItemProps {
  icon: string;
  label: string;
  onPress: () => void;
  variant?: 'default' | 'danger' | 'warning';
  showArrow?: boolean;
}

export const ProfileMenuItem: React.FC<ProfileMenuItemProps> = ({
  icon,
  label,
  onPress,
  variant = 'default',
  showArrow = true,
}) => {
  const getIconColor = () => {
    switch (variant) {
      case 'danger':
        return '#FF3B30';
      case 'warning':
        return '#FF9500';
      default:
        return '#00FFA3';
    }
  };

  const getBorderColor = () => {
    switch (variant) {
      case 'danger':
        return 'rgba(255, 59, 48, 0.3)';
      case 'warning':
        return 'rgba(255, 149, 0, 0.3)';
      default:
        return 'rgba(255, 255, 255, 0.1)';
    }
  };

  const getBackgroundColor = () => {
    switch (variant) {
      case 'danger':
        return 'rgba(255, 59, 48, 0.1)';
      case 'warning':
        return 'rgba(255, 149, 0, 0.1)';
      default:
        return 'rgba(255, 255, 255, 0.05)';
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.menuItem,
        {
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons name={icon} size={24} color={getIconColor()} />
      <Text
        style={[
          styles.menuText,
          variant === 'danger' && styles.dangerText,
          variant === 'warning' && styles.warningText,
        ]}
      >
        {label}
      </Text>
      {showArrow && (
        <Ionicons name="chevron-forward" size={20} color="#666" />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
    marginLeft: 16,
  },
  dangerText: {
    color: '#FF3B30',
    fontWeight: '600',
  },
  warningText: {
    color: '#FF9500',
    fontWeight: '600',
  },
});

