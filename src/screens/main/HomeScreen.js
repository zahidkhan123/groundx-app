import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { api } from '../../services/api';
import ListingCard from '../../components/ListingCard';
import FloatingButton from '../../components/Button/FloatingButton';
import { useAuth } from '../../context/AuthContext';

const HomeScreen = ({ navigation }) => {
  const { isAuthenticated } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSport, setSelectedSport] = useState('all');

  const sports = [
    'all',
    'cricket',
    'football',
    'hockey',
    'badminton',
    'table_tennis',
    'volleyball',
    'tennis',
    'basketball',
    'baseball',
    'kabaddi',
    'squash',
    'golf',
    'rugby',
    'athletics',
    'swimming',
    'handball',
    'chess',
    'cycling',
    'boxing',
  ];

  useEffect(() => {
    loadListings();
  }, [selectedSport]);

  const loadListings = async () => {
    try {
      setLoading(true);
      const params = selectedSport !== 'all' ? { sport: selectedSport } : {};
      const response = await api.get('/listings', { params });
      setListings(response.data.data);
    } catch (error) {
      console.error('Error loading listings:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadListings();
  };

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>SportsConnect</Text>
        <View style={styles.sportFilter}>
          <FlatList
            horizontal
            data={sports}
            keyExtractor={item => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.sportChip,
                  selectedSport === item && styles.sportChipActive,
                ]}
                onPress={() => setSelectedSport(item)}
              >
                <Text
                  style={[
                    styles.sportChipText,
                    selectedSport === item && styles.sportChipTextActive,
                  ]}
                >
                  {item.charAt(0).toUpperCase() +
                    item.slice(1).replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            )}
            showsHorizontalScrollIndicator={false}
          />
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00FFA3" />
          <Text style={styles.loadingText}>Loading listings...</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={listings}
            renderItem={({ item }) => (
              <ListingCard
                listing={item}
                onPress={() =>
                  navigation.navigate('ListingDetails', { listingId: item._id })
                }
              />
            )}
            keyExtractor={item => item._id}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#00FFA3"
              />
            }
          />
          {listings.length > 0 && (
            <FloatingButton
              onPress={() => {
                if (isAuthenticated) {
                  navigation.navigate('Create');
                } else {
                  Alert.alert(
                    'Login Required',
                    'Please login or signup to create a listing.',
                    [
                      {
                        text: 'Cancel',
                        style: 'cancel',
                      },
                      {
                        text: 'Login',
                        onPress: () => navigation.navigate('Login'),
                      },
                      {
                        text: 'Sign Up',
                        onPress: () => navigation.navigate('Register'),
                      },
                    ]
                  );
                }
              }}
              title="+"
              colors={['#00FFA3', '#00CFFF']}
            />
          )}
        </>
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  sportFilter: {
    marginTop: 8,
  },
  sportChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  sportChipActive: {
    backgroundColor: 'rgba(0, 255, 163, 0.2)',
    borderColor: '#00FFA3',
  },
  sportChipText: {
    color: '#999',
    fontSize: 14,
  },
  sportChipTextActive: {
    color: '#00FFA3',
    fontWeight: 'bold',
  },
  list: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#999',
    fontWeight: '500',
  },
});

export default HomeScreen;
