// path: mobile/src/components/home/QuickFilterTile.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

interface QuickFilterTileProps {
  label: string;
  icon?: string; // Emoji or icon name
  onPress: () => void;
  isActive?: boolean;
}

export const QuickFilterTile: React.FC<QuickFilterTileProps> = ({
  label,
  icon,
  onPress,
  isActive = false,
}) => {
  return (
    <TouchableOpacity
      style={[styles.container, isActive && styles.containerActive]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {icon && <Text style={styles.icon}>{icon}</Text>}
      <Text style={[styles.label, isActive && styles.labelActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  containerActive: {
    backgroundColor: '#00FFA3',
    borderColor: '#00FFA3',
  },
  icon: {
    fontSize: 16,
    marginRight: 6,
  },
  label: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  labelActive: {
    color: '#000000',
  },
});

