import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

interface BookingFilterTabsProps {
  activeFilter: string | undefined;
  onFilterChange: (filter: string | undefined) => void;
}

interface FilterOption {
  label: string;
  value: string | undefined;
}

const FILTER_OPTIONS: FilterOption[] = [
  { label: 'All', value: undefined },
  { label: 'Pending', value: 'pending_payment' },
  { label: 'Confirmed', value: 'confirmed' },
];

export const BookingFilterTabs: React.FC<BookingFilterTabsProps> = ({
  activeFilter,
  onFilterChange,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {FILTER_OPTIONS.map((option) => {
        const isActive = activeFilter === option.value;
        return (
          <TouchableOpacity
            key={option.value || 'all'}
            style={[styles.filterButton, isActive && styles.filterButtonActive]}
            onPress={() => onFilterChange(option.value)}
            activeOpacity={0.7}
          >
            <Text
              style={[styles.filterText, isActive && styles.filterTextActive]}
            >
              {option.label}
            </Text>
            {isActive && <View style={styles.activeIndicator} />}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 4,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: 8,
    position: 'relative',
    minHeight: 36,
    justifyContent: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#00FFA3',
  },
  filterText: {
    fontSize: 14,
    color: '#999',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#000',
    fontWeight: '600',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 2,
    left: '50%',
    marginLeft: -8,
    width: 16,
    height: 2,
    backgroundColor: '#000',
    borderRadius: 1,
  },
});

