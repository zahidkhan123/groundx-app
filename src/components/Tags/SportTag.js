import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const SportTag = ({ icon, label, isSelected, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.container, isSelected && styles.selected]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {icon || <Icon name="football" size={18} color="white" />}
      <Text style={styles.label}>{label}</Text>
      {isSelected && (
        <Icon
          name="checkmark-circle"
          size={16}
          color="white"
          style={styles.checkIcon}
        />
      )}
    </TouchableOpacity>
  );
};

export default SportTag;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#2c2839',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selected: {
    backgroundColor: '#6b12e7',
    borderColor: '#8b5cf6',
  },
  label: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  checkIcon: {
    marginLeft: 4,
  },
});
