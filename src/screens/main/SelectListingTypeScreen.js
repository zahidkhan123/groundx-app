import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { api } from '../../services/api';

const SelectListingTypeScreen = ({ route, navigation }) => {
  const { sportType } = route.params;
  const [listingTypes, setListingTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadListingTypes();
  }, [sportType]);

  const loadListingTypes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get(`/form-schema/listing-types/${sportType}`);
      setListingTypes(response.data.data);
    } catch (err) {
      console.error('Error loading listing types:', err);
      setError('Failed to load listing types. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectType = typeId => {
    navigation.navigate('DynamicForm', {
      sportType,
      listingType: typeId,
    });
  };

  if (loading) {
    return (
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={styles.container}
      >
        {/* <View style={styles.header}> */}
        {/* <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity> */}
        {/* <Text style={styles.headerTitle}>Select Listing Type</Text> */}
        {/* </View> */}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00FFA3" />
          <Text style={styles.loadingText}>Loading listing types...</Text>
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
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Select Listing Type</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadListingTypes}
          >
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
      <View style={styles.header}>
        {/* <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity> */}
        {/* <Text style={styles.headerTitle}>Select Listing Type</Text> */}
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
            Pick a role to get started.
          </Text>
        </View>
      </View>

      <FlatList
        data={listingTypes}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.typeCard}
            onPress={() => handleSelectType(item.id)}
          >
            <View style={styles.cardContent}>
              <Ionicons name={item.icon} size={32} color="#00FFA3" />
              <View style={styles.textContainer}>
                <Text style={styles.typeName}>{item.name}</Text>
                <Text style={styles.typeDescription}>{item.description}</Text>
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
  list: {
    padding: 16,
  },
  introContainer: {
    alignItems: 'center',
    marginTop: 2,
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
  typeCard: {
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
  typeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  typeDescription: {
    fontSize: 14,
    color: '#999',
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
});

export default SelectListingTypeScreen;
