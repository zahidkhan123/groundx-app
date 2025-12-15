// path: SportsHub/src/screens/main/GroundsListScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { groundsAPI, Ground } from '../../api/grounds';
import Toast from 'react-native-toast-message';
import { SearchHeader } from '../../components/home/SearchHeader';
import { FilterChips } from '../../components/home/FilterChips';
import { PromoBanner } from '../../components/home/PromoBanner';
import { EnhancedGroundCard } from '../../components/home/EnhancedGroundCard';

interface GroundsListScreenProps {
  navigation: any;
}


const FILTER_CHIPS = [
  { label: 'All', value: '' },
  { label: 'Cricket', value: 'cricket' },
  { label: 'Football', value: 'football' },
  { label: 'Futsal', value: 'futsal' },
  { label: 'Badminton', value: 'badminton' },
  { label: 'Tennis', value: 'tennis' },
];

export default function GroundsListScreen({ navigation }: GroundsListScreenProps) {
  const [grounds, setGrounds] = useState<Ground[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSport, setSelectedSport] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    city: '',
    sportType: '',
    page: 1,
    limit: 20,
  });

  useEffect(() => {
    setFilters((prev) => ({ ...prev, sportType: selectedSport }));
  }, [selectedSport]);

  useEffect(() => {
    loadGrounds();
  }, [filters, searchQuery]);

  const loadGrounds = async () => {
    try {
      setLoading(true);
      const response = await groundsAPI.getGrounds(filters);
      if (response.success) {
        let filteredGrounds = response.data.grounds || [];
        
        // Filter by search query if provided
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          filteredGrounds = filteredGrounds.filter((ground: Ground) => {
            return (
              ground.name.toLowerCase().includes(query) ||
              ground.location.city.toLowerCase().includes(query) ||
              ground.location.address.toLowerCase().includes(query) ||
              ground.sportType.toLowerCase().includes(query) ||
              (ground.description && ground.description.toLowerCase().includes(query))
            );
          });
        }
        
        setGrounds(filteredGrounds);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to load grounds',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to load grounds',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadGrounds();
  };

  const handleFavoritePress = (groundId: string) => {
    // TODO: Implement favorite functionality
    Toast.show({
      type: 'info',
      text1: 'Favorite',
      text2: 'Favorite functionality coming soon',
    });
  };

  const renderGroundCard = ({ item, index }: { item: Ground; index: number }) => {
    return (
      <View style={[styles.cardWrapper, (index + 1) % 2 === 0 && styles.cardWrapperLast]}>
        <EnhancedGroundCard
          ground={item}
          onPress={() => navigation.navigate('GroundDetail', { groundId: item._id })}
          onFavoritePress={handleFavoritePress}
          isFavorite={false}
          showAvailability={true}
        />
      </View>
    );
  };

  const renderHeader = () => (
    <View>
      <SearchHeader
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onFilterPress={() => {
          Toast.show({
            type: 'info',
            text1: 'Filters',
            text2: 'Filter functionality coming soon',
          });
        }}
      />
      <PromoBanner
        title="Book Top Rated Grounds Near You"
        onPress={() => {
          // Navigate to featured grounds or handle promo action
        }}
      />
      <FilterChips
        chips={FILTER_CHIPS}
        selectedValue={selectedSport}
        onSelect={setSelectedSport}
      />
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Nearby Grounds</Text>
        <TouchableOpacity onPress={() => {
          Toast.show({
            type: 'info',
            text1: 'See All',
            text2: 'View all grounds',
          });
        }}>
          <Text style={styles.seeAllText}>See All →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && grounds.length === 0) {
    return (
      <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <FlatList
          data={grounds}
          renderItem={renderGroundCard}
          keyExtractor={(item) => item._id}
          numColumns={2}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.row}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00FFA3" />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="football-outline" size={64} color="#666" />
              <Text style={styles.emptyText}>No grounds found</Text>
            </View>
          }
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  cardWrapper: {
    width: (Dimensions.get('window').width - 48) / 2,
  },
  cardWrapperLast: {
    marginRight: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00FFA3',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 16,
  },
});

