import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

interface SearchHeaderProps {
  searchValue?: string;
  onSearchChange?: (text: string) => void;
  onSearchPress?: () => void;
  onFilterPress?: () => void;
  placeholder?: string;
  showLogo?: boolean;
}

const { width } = Dimensions.get('window');

export const SearchHeader: React.FC<SearchHeaderProps> = ({
  searchValue = '',
  onSearchChange,
  onSearchPress,
  onFilterPress,
  placeholder = 'Search grounds, sports, locations',
  showLogo = true,
}) => {
  return (
    <View style={styles.container}>
      {/* App Title/Logo */}
      {/* {showLogo && (
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>groundlyx</Text>
        </View>
      )} */}

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <Icon name="search-outline" size={20} color="#999" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder={placeholder}
          placeholderTextColor="#999"
          value={searchValue}
          onChangeText={onSearchChange}
          onFocus={onSearchPress}
          returnKeyType="search"
        />
        {searchValue.length > 0 && (
          <TouchableOpacity
            onPress={() => onSearchChange?.('')}
            style={styles.clearButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Icon name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        )}
        {onFilterPress && (
          <TouchableOpacity
            onPress={onFilterPress}
            style={styles.filterIconContainer}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Icon name="filter-outline" size={20} color="#00FFA3" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: 'transparent',
  },
  logoContainer: {
    marginBottom: 12,
  },
  logoText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#FFFFFF',
    padding: 0,
  },
  clearButton: {
    marginRight: 8,
    padding: 4,
  },
  filterIconContainer: {
    padding: 4,
  },
});

