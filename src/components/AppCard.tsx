import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../theme/colors';
import { borderRadius, spacing } from '../theme/spacing';

interface AppCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  selected?: boolean;
  onPress?: () => void;
}

const AppCard: React.FC<AppCardProps> = ({
  children,
  style,
  selected = false,
  onPress,
}) => {
  const cardStyle = [
    styles.card,
    selected && styles.cardSelected,
    style,
  ];

  if (onPress) {
    const { TouchableOpacity } = require('react-native');
    return (
      <TouchableOpacity style={cardStyle} onPress={onPress} activeOpacity={0.8}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card.background,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.card.border,
    padding: spacing.lg,
    // Glassmorphism effect
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardSelected: {
    borderColor: colors.primary.main,
    backgroundColor: colors.card.selected,
    shadowColor: colors.primary.glow,
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
});

export default AppCard;

