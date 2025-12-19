import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { createPlayerProfile, createGroundOwnerProfile } from '../../api/profile';
import { useAuth } from '../../context/AuthContext';
import { getAppConfig, AppConfig } from '../../services/appConfig';

/**
 * Profile Setup Screen - groundlyx
 * After role selection, user completes their profile
 */
export default function ProfileSetupScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { refreshUser } = useAuth();
  const { role } = (route.params as any) || {};
  const [loading, setLoading] = useState(false);
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [selectedState, setSelectedState] = useState<string>('');

  // Player form state
  const [playerData, setPlayerData] = useState({
    fullName: '',
    gender: 'Male' as 'Male' | 'Female' | 'Other',
    age: '',
    state: '',
    city: '',
    phone: '',
    avatar: '',
    cnic: '',
  });

  // Ground owner form state
  const [ownerData, setOwnerData] = useState({
    ownerName: '',
    phone: '',
    cnic: '',
    businessName: '',
    groundName: '',
    groundAddress: '',
    state: '',
    city: '',
    location: { lat: 0, lng: 0 },
    images: [] as string[],
    description: '',
    facilities: [] as string[],
    pricing: {
      hourly: '',
      daily: '',
      weekly: '',
      monthly: '',
    },
  });

  // Load app config on mount
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const config = await getAppConfig();
        setAppConfig(config);
      } catch (error) {
        console.error('Failed to load app config:', error);
        Alert.alert('Error', 'Failed to load configuration. Please try again.');
      } finally {
        setLoadingConfig(false);
      }
    };
    loadConfig();
  }, []);

  // Get cities for selected state
  const getCitiesForState = (stateId: string) => {
    if (!appConfig || !stateId) return [];
    const state = appConfig.states.find((s) => s._id === stateId);
    return state?.cities || [];
  };

  const handlePlayerSubmit = async () => {
    if (!playerData.fullName || !playerData.gender || !playerData.age || !playerData.state || !playerData.city || !playerData.phone) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await createPlayerProfile({
        fullName: playerData.fullName,
        gender: playerData.gender,
        age: parseInt(playerData.age),
        state: playerData.state,
        city: playerData.city,
        phone: playerData.phone,
        avatar: playerData.avatar,
        cnic: playerData.cnic,
      });

      if (response.success) {
        // Update user in AsyncStorage with profile completion status
        const currentUserStr = await AsyncStorage.getItem('user');
        if (currentUserStr) {
          const currentUser = JSON.parse(currentUserStr);
          const updatedUser = { 
            ...currentUser, 
            isProfileCompleted: true 
          };
          await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
        }
        
        // Refresh user in auth context - this will trigger RootNavigator to switch to MainStack
        await refreshUser();
        
        Alert.alert('Success', 'Profile created successfully!', [
          {
            text: 'OK',
            onPress: () => {
              // RootNavigator will automatically show MainStack when isAuthenticated is true
            },
          },
        ]);
      } else {
        Alert.alert('Error', response.message || 'Failed to create profile');
      }
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.message || 'Failed to create profile');
    } finally {
      setLoading(false);
    }
  };

  const handleOwnerSubmit = async () => {
    if (!ownerData.ownerName || !ownerData.phone || !ownerData.cnic || !ownerData.businessName || 
        !ownerData.groundName || !ownerData.groundAddress || !ownerData.state || !ownerData.city) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await createGroundOwnerProfile({
        ownerName: ownerData.ownerName,
        phone: ownerData.phone,
        cnic: ownerData.cnic,
        businessName: ownerData.businessName,
        groundName: ownerData.groundName,
        groundAddress: ownerData.groundAddress,
        state: ownerData.state,
        city: ownerData.city,
        location: ownerData.location,
        images: ownerData.images,
        description: ownerData.description,
        facilities: ownerData.facilities,
        pricing: ownerData.pricing.hourly ? {
          hourly: parseFloat(ownerData.pricing.hourly),
          daily: ownerData.pricing.daily ? parseFloat(ownerData.pricing.daily) : undefined,
          weekly: ownerData.pricing.weekly ? parseFloat(ownerData.pricing.weekly) : undefined,
          monthly: ownerData.pricing.monthly ? parseFloat(ownerData.pricing.monthly) : undefined,
        } : undefined,
      });

      if (response.success) {
        // Update user in AsyncStorage with profile completion status
        const currentUserStr = await AsyncStorage.getItem('user');
        if (currentUserStr) {
          const currentUser = JSON.parse(currentUserStr);
          const updatedUser = { 
            ...currentUser, 
            isProfileCompleted: true 
          };
          await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
        }
        
        // Refresh user in auth context - this will trigger RootNavigator to switch to MainStack
        await refreshUser();
        
        Alert.alert('Success', 'Profile created successfully!', [
          {
            text: 'OK',
            onPress: () => {
              // RootNavigator will automatically show MainStack when isAuthenticated is true
            },
          },
        ]);
      } else {
        Alert.alert('Error', response.message || 'Failed to create profile');
      }
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.message || 'Failed to create profile');
    } finally {
      setLoading(false);
    }
  };

  if (role === 'player') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>Complete Your Player Profile</Text>
          
          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Full Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor="#666"
                value={playerData.fullName}
                onChangeText={(text) => setPlayerData({ ...playerData, fullName: text })}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Gender *</Text>
              <View style={styles.radioGroup}>
                {['Male', 'Female', 'Other'].map((gender) => (
                  <TouchableOpacity
                    key={gender}
                    style={[
                      styles.radioButton,
                      playerData.gender === gender && styles.radioButtonActive,
                    ]}
                    onPress={() => setPlayerData({ ...playerData, gender: gender as any })}
                  >
                    <Text
                      style={[
                        styles.radioText,
                        playerData.gender === gender && styles.radioTextActive,
                      ]}
                    >
                      {gender}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Age *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your age"
                placeholderTextColor="#666"
                value={playerData.age}
                onChangeText={(text) => setPlayerData({ ...playerData, age: text })}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>State *</Text>
              {loadingConfig ? (
                <ActivityIndicator size="small" color="#00FFA3" />
              ) : (
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={playerData.state}
                    onValueChange={(value) => {
                      setPlayerData({ ...playerData, state: value, city: '' });
                    }}
                    style={styles.picker}
                    dropdownIconColor="#00FFA3"
                  >
                    <Picker.Item label="Select State" value="" />
                    {appConfig?.states.map((state) => (
                      <Picker.Item key={state._id} label={state.name} value={state._id} />
                    ))}
                  </Picker>
                </View>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>City *</Text>
              {loadingConfig ? (
                <ActivityIndicator size="small" color="#00FFA3" />
              ) : (
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={playerData.city}
                    onValueChange={(value) => setPlayerData({ ...playerData, city: value })}
                    style={styles.picker}
                    dropdownIconColor="#00FFA3"
                    enabled={!!playerData.state}
                  >
                    <Picker.Item label={playerData.state ? "Select City" : "Select State first"} value="" />
                    {getCitiesForState(playerData.state).map((city) => (
                      <Picker.Item key={city._id} label={city.name} value={city._id} />
                    ))}
                  </Picker>
                </View>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Phone *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your phone number"
                placeholderTextColor="#666"
                value={playerData.phone}
                onChangeText={(text) => setPlayerData({ ...playerData, phone: text })}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>CNIC (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your CNIC"
                placeholderTextColor="#666"
                value={playerData.cnic}
                onChangeText={(text) => setPlayerData({ ...playerData, cnic: text })}
              />
            </View>

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handlePlayerSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text style={styles.buttonText}>Complete Profile</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Ground Owner form
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Complete Your Ground Owner Profile</Text>
        
        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Owner Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter owner name"
              placeholderTextColor="#666"
              value={ownerData.ownerName}
              onChangeText={(text) => setOwnerData({ ...ownerData, ownerName: text })}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Phone *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter phone number"
              placeholderTextColor="#666"
              value={ownerData.phone}
              onChangeText={(text) => setOwnerData({ ...ownerData, phone: text })}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>CNIC *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter CNIC"
              placeholderTextColor="#666"
              value={ownerData.cnic}
              onChangeText={(text) => setOwnerData({ ...ownerData, cnic: text })}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Business Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter business name"
              placeholderTextColor="#666"
              value={ownerData.businessName}
              onChangeText={(text) => setOwnerData({ ...ownerData, businessName: text })}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Ground Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter ground name"
              placeholderTextColor="#666"
              value={ownerData.groundName}
              onChangeText={(text) => setOwnerData({ ...ownerData, groundName: text })}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Ground Address *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter ground address"
              placeholderTextColor="#666"
              value={ownerData.groundAddress}
              onChangeText={(text) => setOwnerData({ ...ownerData, groundAddress: text })}
              multiline
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>State *</Text>
            {loadingConfig ? (
              <ActivityIndicator size="small" color="#00FFA3" />
            ) : (
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={ownerData.state}
                  onValueChange={(value) => {
                    setOwnerData({ ...ownerData, state: value, city: '' });
                  }}
                  style={styles.picker}
                  dropdownIconColor="#00FFA3"
                >
                  <Picker.Item label="Select State" value="" />
                  {appConfig?.states.map((state) => (
                    <Picker.Item key={state._id} label={state.name} value={state._id} />
                  ))}
                </Picker>
              </View>
            )}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>City *</Text>
            {loadingConfig ? (
              <ActivityIndicator size="small" color="#00FFA3" />
            ) : (
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={ownerData.city}
                  onValueChange={(value) => setOwnerData({ ...ownerData, city: value })}
                  style={styles.picker}
                  dropdownIconColor="#00FFA3"
                  enabled={!!ownerData.state}
                >
                  <Picker.Item label={ownerData.state ? "Select City" : "Select State first"} value="" />
                  {getCitiesForState(ownerData.state).map((city) => (
                    <Picker.Item key={city._id} label={city.name} value={city._id} />
                  ))}
                </Picker>
              </View>
            )}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Description (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Enter ground description"
              placeholderTextColor="#666"
              value={ownerData.description}
              onChangeText={(text) => setOwnerData({ ...ownerData, description: text })}
              multiline
              numberOfLines={4}
            />
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleOwnerSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.buttonText}>Complete Profile</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  scrollContent: {
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00ff7f',
    textAlign: 'center',
    marginBottom: 32,
  },
  form: {
    gap: 20,
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00ff7f',
  },
  input: {
    backgroundColor: 'rgba(0, 255, 127, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 127, 0.3)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#fff',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 127, 0.3)',
    borderRadius: 12,
    backgroundColor: 'rgba(0, 255, 127, 0.1)',
    marginTop: 8,
    overflow: 'hidden',
  },
  picker: {
    color: '#fff',
    height: 50,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  radioGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  radioButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 127, 0.3)',
    backgroundColor: 'rgba(0, 255, 127, 0.05)',
    alignItems: 'center',
  },
  radioButtonActive: {
    borderColor: '#00ff7f',
    backgroundColor: 'rgba(0, 255, 127, 0.2)',
  },
  radioText: {
    color: '#888',
    fontSize: 14,
  },
  radioTextActive: {
    color: '#00ff7f',
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#00ff7f',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
});

