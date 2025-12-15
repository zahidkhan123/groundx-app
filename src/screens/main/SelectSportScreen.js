import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const SPORT_ICONS = {
  cricket: 'baseball-outline',
  football: 'football-outline',
  hockey: 'ice-cream-outline',
  badminton: 'tennisball-outline',
  table_tennis: 'tennisball-outline',
  volleyball: 'basketball-outline',
  tennis: 'tennisball-outline',
  basketball: 'basketball-outline',
  baseball: 'baseball-outline',
  kabaddi: 'people-outline',
  squash: 'tennisball-outline',
  golf: 'golf-outline',
  rugby: 'football-outline',
  athletics: 'walk-outline',
  swimming: 'water-outline',
  handball: 'basketball-outline',
  chess: 'square-outline',
  cycling: 'bicycle-outline',
  boxing: 'fitness-outline',
};

const SelectSportScreen = ({ navigation }) => {
  const { isAuthenticated } = useAuth();
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      Alert.alert(
        'Login Required',
        'Please login or signup to create a listing.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => navigation.goBack(),
          },
          {
            text: 'Login',
            onPress: () => {
              navigation.goBack();
              navigation.navigate('Login');
            },
          },
          {
            text: 'Sign Up',
            onPress: () => {
              navigation.goBack();
              navigation.navigate('Signup');
            },
          },
        ]
      );
    } else {
      loadSports();
    }
  }, [isAuthenticated, navigation]);

  const loadSports = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/form-schema/sports');
      const sportsWithIcons = response.data.data.map(sport => ({
        ...sport,
        icon: SPORT_ICONS[sport.id] || 'help-outline',
      }));
      setSports(sportsWithIcons);
    } catch (err) {
      console.error('Error loading sports:', err);
      setError('Failed to load sports. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSport = sportId => {
    navigation.navigate('SelectListingType', { sportType: sportId });
  };

  const filteredSports = useMemo(() => {
    if (!query.trim()) return sports;
    const q = query.toLowerCase();
    return sports.filter(s => s.name?.toLowerCase().includes(q));
  }, [sports, query]);

  if (loading) {
    return (
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={styles.container}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00FFA3" />
          <Text style={styles.loadingText}>Loading sports...</Text>
        </View>
      </LinearGradient>
    );
  }

  if (error) {
    return (
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={styles.container}
      >
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadSports}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <View style={styles.header}>{/* header remains unchanged */}</View>
      <View
        style={[
          styles.introContainer,
          { alignItems: 'flex-start', paddingHorizontal: 16 },
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons
            name="sparkles"
            color="#00FFA3"
            size={20}
            style={{ marginRight: 5 }}
          />
          <Text style={styles.introTitle}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>
              Choose Your Game!
            </Text>
          </Text>
        </View>
        <Text style={[styles.introSubText, { alignSelf: 'flex-start' }]}>
          Pick a sport to get started.
        </Text>
      </View>
      {/* Search bar */}
      {sports.length > 0 && (
        <View style={styles.searchWrapper}>
          <Ionicons
            name="search-outline"
            size={20}
            color="#999"
            style={styles.searchIcon}
          />
          <TextInput
            placeholder="Search a sport..."
            placeholderTextColor="#666"
            value={query}
            onChangeText={setQuery}
            style={styles.searchInput}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons
                name="close-circle"
                size={20}
                color="#999"
                style={styles.clearIcon}
              />
            </TouchableOpacity>
          )}
        </View>
      )}

      <FlatList
        data={filteredSports}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          query.trim() ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="search-outline"
                size={48}
                color="#666"
                style={{ marginBottom: 16 }}
              />
              <Text style={styles.emptyTitle}>No sports found</Text>
              <Text style={styles.emptySubtitle}>
                Try a different search term
              </Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.sportCard}
            onPress={() => handleSelectSport(item.id)}
          >
            <View style={styles.cardContent}>
              <Ionicons name={item.icon} size={32} color="#00FFA3" />
              <View style={styles.textContainer}>
                <Text style={styles.sportName}>{item.name}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  introContainer: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  introTitle: {
    fontSize: 20,
    color: '#00FFCB',
    fontWeight: '700',
    marginBottom: 4,
  },
  introSubText: {
    color: '#D0D0D0',
    opacity: 0.75,
    fontSize: 14,
  },

  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#FFFFFF',
  },
  clearIcon: {
    marginLeft: 8,
  },
  list: {
    padding: 16,
  },
  sportCard: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  cardContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  textContainer: {
    flex: 1,
    marginLeft: 16,
  },
  sportName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#999',
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#00FFA3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#0D0D0D',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    marginTop: 40,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

export default SelectSportScreen;
