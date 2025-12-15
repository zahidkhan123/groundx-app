import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const SearchableDropdown = ({
  label,
  data,
  onSelect,
  selectedItem,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  loading = false,
  displayKey = 'name',
  valueKey = 'code',
  emptyText = 'No options available',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredData, setFilteredData] = useState(Array.isArray(data) ? data : []);

  // Update filteredData whenever data prop changes
  useEffect(() => {
    const dataArray = Array.isArray(data) ? data : [];
    console.log('SearchableDropdown - Data prop changed:', dataArray.length, 'items', 'Label:', label);
    
    // Always update filteredData when data changes, regardless of search query
    if (searchQuery.trim() === '') {
      console.log('Setting filteredData to full data array:', dataArray.length);
      setFilteredData(dataArray);
    } else {
      // If there's a search query, filter the new data
      const filtered = dataArray.filter((item) => {
        const displayValue = item[displayKey] || item.name || '';
        return displayValue.toLowerCase().includes(searchQuery.toLowerCase());
      });
      console.log('Filtered data:', filtered.length);
      setFilteredData(filtered);
    }
  }, [data, displayKey, label, searchQuery]);

  // Reset search query when modal opens to ensure fresh data
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      // Ensure filteredData is synced with current data when modal opens
      const dataArray = Array.isArray(data) ? data : [];
      setFilteredData(dataArray);
    }
  }, [isOpen, data]);

  const handleSelect = (item) => {
    console.log('handleSelect called with:', item);
    onSelect(item);
    setIsOpen(false);
    setSearchQuery('');
    // Reset filteredData to full data when closing
    const dataArray = Array.isArray(data) ? data : [];
    setFilteredData(dataArray);
  };

  const selectedDisplayValue = selectedItem
    ? selectedItem[displayKey] || selectedItem.name
    : '';

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TouchableOpacity
        style={[
          styles.dropdownButton,
          isOpen && styles.dropdownButtonOpen,
          selectedItem && styles.dropdownButtonSelected,
        ]}
        onPress={() => {
          console.log('Dropdown opened, data length:', Array.isArray(data) ? data.length : 0);
          setIsOpen(true);
        }}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.dropdownButtonText,
            !selectedItem && styles.dropdownButtonTextPlaceholder,
          ]}
          numberOfLines={1}
        >
          {selectedDisplayValue || placeholder}
        </Text>
        <Icon
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={20}
          color="#9cabba"
        />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label || 'Select'}</Text>
              <TouchableOpacity
                onPress={() => {
                  setIsOpen(false);
                  setSearchQuery('');
                  // Reset filteredData to full data when closing
                  const dataArray = Array.isArray(data) ? data : [];
                  setFilteredData(dataArray);
                }}
                style={styles.closeButton}
              >
                <Icon name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Search Input */}
            <View style={styles.searchContainer}>
              <Icon name="search" size={20} color="#9cabba" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder={searchPlaceholder}
                placeholderTextColor="#9cabba"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus={true}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearchQuery('')}
                  style={styles.clearButton}
                >
                  <Icon name="close-circle" size={20} color="#9cabba" />
                </TouchableOpacity>
              )}
            </View>

            {/* List */}
            {loading ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading...</Text>
              </View>
            ) : filteredData.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Icon name="search-outline" size={48} color="#9cabba" />
                <Text style={styles.emptyText}>
                  {searchQuery ? 'No results found' : emptyText}
                </Text>
              </View>
            ) : (
              <View style={{ flex: 1, minHeight: SCREEN_HEIGHT * 0.6 }}>
                {console.log('Rendering FlatList with', filteredData.length, 'items', 'First item:', filteredData[0] ? filteredData[0].name : 'none')}
                <FlatList
                  data={filteredData}
                  keyExtractor={(item, index) => {
                    const key = item[valueKey] || item.code || item.name || `item-${index}`;
                    return String(key);
                  }}
                  renderItem={({ item, index }) => {
                    const isSelected =
                      selectedItem &&
                      (selectedItem[valueKey] || selectedItem.code) ===
                        (item[valueKey] || item.code);
                    const displayValue = item[displayKey] || item.name || 'Unknown';

                    return (
                      <TouchableOpacity
                        style={[
                          styles.listItem,
                          isSelected && styles.listItemSelected,
                        ]}
                        onPress={() => {
                          console.log('Item pressed:', displayValue);
                          handleSelect(item);
                        }}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.listItemText,
                            isSelected && styles.listItemTextSelected,
                          ]}
                        >
                          {displayValue}
                        </Text>
                        {isSelected && (
                          <Icon name="checkmark-circle" size={20} color="#00CFFF" />
                        )}
                      </TouchableOpacity>
                    );
                  }}
                  style={styles.list}
                  contentContainerStyle={styles.listContent}
                  keyboardShouldPersistTaps="handled"
                  removeClippedSubviews={false}
                  initialNumToRender={100}
                  maxToRenderPerBatch={100}
                  windowSize={21}
                  getItemLayout={(data, index) => ({
                    length: 50,
                    offset: 50 * index,
                    index,
                  })}
                />
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    minHeight: 48,
  },
  dropdownButtonOpen: {
    borderColor: '#00CFFF',
  },
  dropdownButtonSelected: {
    borderColor: '#00CFFF',
    backgroundColor: 'rgba(0, 207, 255, 0.1)',
  },
  dropdownButtonText: {
    flex: 1,
    fontSize: 15,
    color: '#FFFFFF',
    marginRight: 8,
  },
  dropdownButtonTextPlaceholder: {
    color: '#9cabba',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: SCREEN_HEIGHT * 0.9,
    height: SCREEN_HEIGHT * 0.9,
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  closeButton: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    margin: 16,
    marginBottom: 12,
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#FFFFFF',
    paddingVertical: 12,
  },
  clearButton: {
    padding: 4,
  },
  list: {
    flex: 1,
    maxHeight: SCREEN_HEIGHT * 0.7,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  listItemSelected: {
    backgroundColor: 'rgba(0, 207, 255, 0.1)',
  },
  listItemText: {
    flex: 1,
    fontSize: 15,
    color: '#FFFFFF',
  },
  listItemTextSelected: {
    color: '#00CFFF',
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    color: '#9cabba',
    fontSize: 14,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#9cabba',
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
  },
});

export default SearchableDropdown;

