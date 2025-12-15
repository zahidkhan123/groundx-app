import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const PostType = ({ icon, title, subtitle, isSelected, onSelect }) => {
  return (
    <TouchableOpacity
      style={[styles.container, isSelected && styles.selected]}
      onPress={onSelect}
    >
      <View style={styles.iconBox}>
        <Icon name={icon} size={24} color="white" />
      </View>
      <View style={styles.textBox}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
    flexDirection: 'row',
    backgroundColor: '#1a1e23',
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    minHeight: 72,
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 12,
  },
  selected: {
    borderColor: 'black',
    backgroundColor: 'gray',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#111418',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#888',
  },
  textBox: {
    marginLeft: 16,
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  subtitle: {
    color: '#FFFFFF',
    fontSize: 13,
    marginTop: 2,
  },
});

export default PostType;
