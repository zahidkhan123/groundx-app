import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface SelectableChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export const SelectableChip: React.FC<SelectableChipProps> = ({
  label,
  selected,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={[styles.chip, selected && styles.chipSelected]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: 8,
    marginBottom: 8,
  },
  chipSelected: {
    backgroundColor: 'rgba(0, 255, 163, 0.2)',
    borderColor: '#00FFA3',
  },
  chipText: {
    fontSize: 14,
    color: '#CCCCCC',
  },
  chipTextSelected: {
    color: '#00FFA3',
    fontWeight: '600',
  },
});

