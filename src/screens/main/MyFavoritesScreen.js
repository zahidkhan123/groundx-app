import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { EnhancedGroundCard } from '../../components/home/EnhancedGroundCard';
import { FilterChips } from '../../components/home/FilterChips';
import Toast from 'react-native-toast-message';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // 2 columns with margins

const CATEGORY_CHIPS = [
  { label: 'All', value: 'all' },
  { label: 'Cricket', value: 'cricket' },
  { label: 'Football', value: 'football' },
  { label: 'Recently Saved', value: 'recent' },
];

// Mock data - replace with actual API call
const MOCK_SAVED_GROUNDS = [];

const MyFavoritesScreen = ({ navigation }) => {
  const [savedGrounds, setSavedGrounds] = useState(MOCK_SAVED_GROUNDS);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    loadSavedGrounds();
  }, [selectedCategory]);

  const loadSavedGrounds = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call to fetch saved grounds
      // const response = await favoritesAPI.getSavedGrounds({ category: selectedCategory });
      // setSavedGrounds(response.data);
      
      // For now, show empty state
      setSavedGrounds([]);
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load saved grounds',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFavoritePress = (groundId: string) => {
    // TODO: Implement remove from favorites
    Toast.show({
      type: 'info',
      text1: 'Removed',
      text2: 'Ground removed from favorites',
    });
    setSavedGrounds(savedGrounds.filter((g) => g._id !== groundId));
  };

  const renderGroundCard = ({ item, index }) => {
    const isLastInRow = (index + 1) % 2 === 0;
    
    return (
      <View style={[styles.cardWrapper, isLastInRow && styles.cardWrapperLast]}>
        <EnhancedGroundCard
          ground={item}
          onPress={() => navigation.navigate('GroundDetail', { groundId: item._id })}
          onFavoritePress={handleFavoritePress}
          isFavorite={true}
          showAvailability={false}
        />
      </View>
    );
  };

  const renderHeader = () => (
    <View>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            Saved Grounds ({savedGrounds.length})
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setIsEditMode(!isEditMode)}
          style={styles.editButton}
        >
          <Text style={styles.editButtonText}>
            {isEditMode ? 'Done' : 'Edit'}
          </Text>
        </TouchableOpacity>
      </View>
      <FilterChips
        chips={CATEGORY_CHIPS}
        selectedValue={selectedCategory}
        onSelect={setSelectedCategory}
      />
    </View>
  );

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <FlatList
          data={savedGrounds}
          renderItem={renderGroundCard}
          keyExtractor={(item) => item._id}
          numColumns={2}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.row}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="heart-outline" size={64} color="#666" />
              <Text style={styles.emptyTitle}>No Saved Grounds</Text>
              <Text style={styles.emptyText}>
                Start saving your favorite grounds to see them here
              </Text>
            </View>
          }
        />
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#00FFA3" />
      </View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00FFA3',
  },
  listContent: {
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  cardWrapper: {
    width: CARD_WIDTH,
  },
  cardWrapperLast: {
    marginRight: 0,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
});

export default MyFavoritesScreen;
