import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

type GroundListMode = 'ALL' | 'NEARBY';

interface SearchHeaderProps {
  searchValue?: string;
  onSearchChange?: (text: string) => void;
  onSearchPress?: () => void;
  onFilterPress?: () => void;
  onLocationPress?: () => void;
  onResetPress?: () => void;
  placeholder?: string;
  showLogo?: boolean;
  locationLoading?: boolean;
  groundMode?: GroundListMode;
}

const { width } = Dimensions.get('window');

export const SearchHeader: React.FC<SearchHeaderProps> = ({
  searchValue = '',
  onSearchChange,
  onSearchPress,
  onFilterPress,
  onLocationPress,
  onResetPress,
  placeholder = 'Search grounds, sports, locations',
  showLogo = true,
  locationLoading = false,
  groundMode = 'ALL',
}) => {
  return (
    <View style={styles.container}>
      {/* App Title/Logo */}
      {/* {showLogo && (
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>playlio</Text>
        </View>
      )} */}

      {/* Search Input with Location Icon in Center */}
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
        {searchValue.length > 0 && groundMode === 'ALL' && (
          <TouchableOpacity
            onPress={() => onSearchChange?.('')}
            style={styles.clearButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Icon name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        )}
        
        {/* Location Icon / Near You Badge */}
        {groundMode === 'ALL' ? (
          // Show location icon in ALL mode
          onLocationPress && (
            <TouchableOpacity
              onPress={onLocationPress}
              style={styles.locationIconContainer}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              disabled={locationLoading}
            >
              {locationLoading ? (
                <ActivityIndicator size="small" color="#00FFA3" />
              ) : (
                <Icon name="location" size={22} color="#00FFA3" />
              )}
            </TouchableOpacity>
          )
        ) : (
          // Show "Near You" badge with reset button in NEARBY mode
          <View style={styles.nearYouContainer}>
            <Text style={styles.nearYouText}>Near You</Text>
            {onResetPress && (
              <TouchableOpacity
                onPress={onResetPress}
                style={styles.resetButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Icon name="close-circle" size={18} color="#00FFA3" />
              </TouchableOpacity>
            )}
          </View>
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
    paddingTop: 0,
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
  locationIconContainer: {
    padding: 4,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 30,
    minHeight: 30,
  },
  nearYouContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 163, 0.15)',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.3)',
  },
  nearYouText: {
    color: '#00FFA3',
    fontSize: 12,
    fontWeight: '600',
    marginRight: 6,
  },
  resetButton: {
    padding: 2,
  },
  filterIconContainer: {
    padding: 4,
  },
});

