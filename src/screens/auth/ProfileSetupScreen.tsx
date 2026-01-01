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
  Platform,
  KeyboardAvoidingView,
  Modal,
  Pressable,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { createPlayerProfile, createGroundOwnerProfile } from '../../api/profile';
import { useAuth } from '../../context/AuthContext';
import { getAppConfig, AppConfig } from '../../services/appConfig';

const BG_GRADIENT = ['#000000', '#0d0d3a', '#1a1a2e'];
const PRIMARY = '#00CFFF';
const ACCENT = '#4F9DED';
const LIGHT_TEXT = '#FFFFFF';
const SUBTLE_TEXT = '#9cabba';
const ERROR = '#ff5454';
const FIELD_BG = 'rgba(79, 157, 237, 0.1)';
const FIELD_BORDER = '#11335b';
const BUTTON_BG = '#4F9DED';
const BUTTON_TEXT = '#fff';

/**
 * Profile Setup Screen - playlio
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
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [showOwnerStatePicker, setShowOwnerStatePicker] = useState(false);
  const [showOwnerCityPicker, setShowOwnerCityPicker] = useState(false);

  // Player form state
  const [playerData, setPlayerData] = useState({
    fullName: '',
    gender: 'Male' as 'Male' | 'Female' | 'Other',
    age: '',
    state: '',
    city: '',
    phone: '',
    avatar: '',
  });

  // Ground owner form state
  const [ownerData, setOwnerData] = useState({
    ownerName: '',
    phone: '',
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
    // Validate all required fields including state
    if (!playerData.fullName || !playerData.gender || !playerData.age || !playerData.state || !playerData.city || !playerData.phone) {
      Alert.alert('Error', 'Please fill in all required fields including State');
      return;
    }

    setLoading(true);
    try {
      const response = await createPlayerProfile({
        fullName: playerData.fullName,
        gender: playerData.gender,
        age: parseInt(playerData.age),
        state: playerData.state, // State is required
        city: playerData.city,
        phone: playerData.phone,
        avatar: playerData.avatar,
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
    // Validate all required fields including state
    if (!ownerData.ownerName || !ownerData.phone || !ownerData.businessName || 
        !ownerData.groundName || !ownerData.groundAddress || !ownerData.state || !ownerData.city) {
      Alert.alert('Error', 'Please fill in all required fields including State');
      return;
    }

    setLoading(true);
    try {
      const response = await createGroundOwnerProfile({
        ownerName: ownerData.ownerName,
        phone: ownerData.phone,
        businessName: ownerData.businessName,
        groundName: ownerData.groundName,
        groundAddress: ownerData.groundAddress,
        state: ownerData.state, // State is required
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

  function renderPlayerForm() {
    return (
      <LinearGradient
        colors={BG_GRADIENT}
        style={styles.container}
      >
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="light-content" />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
            keyboardVerticalOffset={Platform.OS == 'ios' ? 32 : 0}
          >
            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
              <View style={styles.header}>
                <Text style={styles.title}>Complete Your Player Profile</Text>
              </View>
              <View style={styles.form}>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Full Name *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your full name"
                    placeholderTextColor={SUBTLE_TEXT}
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
                    placeholderTextColor={SUBTLE_TEXT}
                    value={playerData.age}
                    onChangeText={(text) => setPlayerData({ ...playerData, age: text })}
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>State *</Text>
                  {loadingConfig ? (
                    <ActivityIndicator size="small" color={PRIMARY} />
                  ) : Platform.OS === 'ios' ? (
                    <>
                      <TouchableOpacity
                        style={styles.pickerButton}
                        onPress={() => setShowStatePicker(true)}
                      >
                        <Text style={styles.pickerButtonText}>
                          {playerData.state
                            ? appConfig?.states.find((s) => s._id === playerData.state)?.name || 'Select State'
                            : 'Select State'}
                        </Text>
                        <Text style={styles.pickerButtonIcon}>▼</Text>
                      </TouchableOpacity>
                      <Modal
                        visible={showStatePicker}
                        transparent={true}
                        animationType="slide"
                        onRequestClose={() => setShowStatePicker(false)}
                      >
                        <Pressable
                          style={styles.modalOverlay}
                          onPress={() => setShowStatePicker(false)}
                        >
                          <View style={styles.modalBackdrop} />
                        </Pressable>
                        <View style={styles.modalContent}>
                          <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select State</Text>
                            <TouchableOpacity
                              onPress={() => setShowStatePicker(false)}
                              style={styles.closeButton}
                            >
                              <Text style={styles.closeButtonText}>✕</Text>
                            </TouchableOpacity>
                          </View>
                          <View style={styles.pickerModalContainer}>
                            <Picker
                              selectedValue={playerData.state}
                              onValueChange={(value) => {
                                setPlayerData({ ...playerData, state: value, city: '' });
                                setTimeout(() => setShowStatePicker(false), 200);
                              }}
                              style={styles.pickerModal}
                              itemStyle={styles.pickerItem}
                            >
                              <Picker.Item label="Select State" value="" />
                              {appConfig?.states.map((state) => (
                                <Picker.Item key={state._id} label={state.name} value={state._id} />
                              ))}
                            </Picker>
                          </View>
                        </View>
                      </Modal>
                    </>
                  ) : (
                    <View style={styles.pickerContainer}>
                      <Picker
                        selectedValue={playerData.state}
                        onValueChange={(value) => {
                          setPlayerData({ ...playerData, state: value, city: '' });
                        }}
                        style={styles.picker}
                        dropdownIconColor={PRIMARY}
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
                    <ActivityIndicator size="small" color={PRIMARY} />
                  ) : Platform.OS === 'ios' ? (
                    <>
                      <TouchableOpacity
                        style={[styles.pickerButton, !playerData.state && styles.pickerButtonDisabled]}
                        onPress={() => playerData.state && setShowCityPicker(true)}
                        disabled={!playerData.state}
                      >
                        <Text style={[styles.pickerButtonText, !playerData.state && styles.pickerButtonTextDisabled]}>
                          {playerData.city
                            ? getCitiesForState(playerData.state).find((c) => c._id === playerData.city)?.name || 'Select City'
                            : playerData.state
                            ? 'Select City'
                            : 'Select State first'}
                        </Text>
                        <Text style={[styles.pickerButtonIcon, !playerData.state && styles.pickerButtonTextDisabled]}>▼</Text>
                      </TouchableOpacity>
                      <Modal
                        visible={showCityPicker}
                        transparent={true}
                        animationType="slide"
                        onRequestClose={() => setShowCityPicker(false)}
                      >
                        <Pressable
                          style={styles.modalOverlay}
                          onPress={() => setShowCityPicker(false)}
                        >
                          <View style={styles.modalBackdrop} />
                        </Pressable>
                        <View style={styles.modalContent}>
                          <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select City</Text>
                            <TouchableOpacity
                              onPress={() => setShowCityPicker(false)}
                              style={styles.closeButton}
                            >
                              <Text style={styles.closeButtonText}>✕</Text>
                            </TouchableOpacity>
                          </View>
                          <View style={styles.pickerModalContainer}>
                            <Picker
                              selectedValue={playerData.city}
                              onValueChange={(value) => {
                                setPlayerData({ ...playerData, city: value });
                                setTimeout(() => setShowCityPicker(false), 200);
                              }}
                              style={styles.pickerModal}
                              itemStyle={styles.pickerItem}
                            >
                              <Picker.Item label="Select City" value="" />
                              {getCitiesForState(playerData.state).map((city) => (
                                <Picker.Item key={city._id} label={city.name} value={city._id} />
                              ))}
                            </Picker>
                          </View>
                        </View>
                      </Modal>
                    </>
                  ) : (
                    <View style={styles.pickerContainer}>
                      <Picker
                        selectedValue={playerData.city}
                        onValueChange={(value) => setPlayerData({ ...playerData, city: value })}
                        style={styles.picker}
                        dropdownIconColor={PRIMARY}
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
                    placeholderTextColor={SUBTLE_TEXT}
                    value={playerData.phone}
                    onChangeText={(text) => setPlayerData({ ...playerData, phone: text })}
                    keyboardType="phone-pad"
                  />
                </View>

                <TouchableOpacity
                  style={[styles.button, loading && styles.buttonDisabled]}
                  onPress={handlePlayerSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color={BUTTON_TEXT} />
                  ) : (
                    <Text style={styles.buttonText}>Complete Profile</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  function renderOwnerForm() {
    return (
      <LinearGradient
        colors={BG_GRADIENT}
        style={styles.container}
      >
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="light-content" />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
            keyboardVerticalOffset={Platform.OS == 'ios' ? 32 : 0}
          >
            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
              <View style={styles.header}>
                <Text style={styles.title}>Complete Your Ground Owner Profile</Text>
              </View>
              <View style={styles.form}>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Owner Name *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter owner name"
                    placeholderTextColor={SUBTLE_TEXT}
                    value={ownerData.ownerName}
                    onChangeText={(text) => setOwnerData({ ...ownerData, ownerName: text })}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Phone *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter phone number"
                    placeholderTextColor={SUBTLE_TEXT}
                    value={ownerData.phone}
                    onChangeText={(text) => setOwnerData({ ...ownerData, phone: text })}
                    keyboardType="phone-pad"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Business Name *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter business name"
                    placeholderTextColor={SUBTLE_TEXT}
                    value={ownerData.businessName}
                    onChangeText={(text) => setOwnerData({ ...ownerData, businessName: text })}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Ground Name *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter ground name"
                    placeholderTextColor={SUBTLE_TEXT}
                    value={ownerData.groundName}
                    onChangeText={(text) => setOwnerData({ ...ownerData, groundName: text })}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Ground Address *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter ground address"
                    placeholderTextColor={SUBTLE_TEXT}
                    value={ownerData.groundAddress}
                    onChangeText={(text) => setOwnerData({ ...ownerData, groundAddress: text })}
                    multiline
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>State *</Text>
                  {loadingConfig ? (
                    <ActivityIndicator size="small" color={PRIMARY} />
                  ) : Platform.OS === 'ios' ? (
                    <>
                      <TouchableOpacity
                        style={styles.pickerButton}
                        onPress={() => setShowOwnerStatePicker(true)}
                      >
                        <Text style={styles.pickerButtonText}>
                          {ownerData.state
                            ? appConfig?.states.find((s) => s._id === ownerData.state)?.name || 'Select State'
                            : 'Select State'}
                        </Text>
                        <Text style={styles.pickerButtonIcon}>▼</Text>
                      </TouchableOpacity>
                      <Modal
                        visible={showOwnerStatePicker}
                        transparent={true}
                        animationType="slide"
                        onRequestClose={() => setShowOwnerStatePicker(false)}
                      >
                        <Pressable
                          style={styles.modalOverlay}
                          onPress={() => setShowOwnerStatePicker(false)}
                        >
                          <View style={styles.modalBackdrop} />
                        </Pressable>
                        <View style={styles.modalContent}>
                          <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select State</Text>
                            <TouchableOpacity
                              onPress={() => setShowOwnerStatePicker(false)}
                              style={styles.closeButton}
                            >
                              <Text style={styles.closeButtonText}>✕</Text>
                            </TouchableOpacity>
                          </View>
                          <View style={styles.pickerModalContainer}>
                            <Picker
                              selectedValue={ownerData.state}
                              onValueChange={(value) => {
                                setOwnerData({ ...ownerData, state: value, city: '' });
                                setTimeout(() => setShowOwnerStatePicker(false), 200);
                              }}
                              style={styles.pickerModal}
                              itemStyle={styles.pickerItem}
                            >
                              <Picker.Item label="Select State" value="" />
                              {appConfig?.states.map((state) => (
                                <Picker.Item key={state._id} label={state.name} value={state._id} />
                              ))}
                            </Picker>
                          </View>
                        </View>
                      </Modal>
                    </>
                  ) : (
                    <View style={styles.pickerContainer}>
                      <Picker
                        selectedValue={ownerData.state}
                        onValueChange={(value) => {
                          setOwnerData({ ...ownerData, state: value, city: '' });
                        }}
                        style={styles.picker}
                        dropdownIconColor={PRIMARY}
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
                    <ActivityIndicator size="small" color={PRIMARY} />
                  ) : Platform.OS === 'ios' ? (
                    <>
                      <TouchableOpacity
                        style={[styles.pickerButton, !ownerData.state && styles.pickerButtonDisabled]}
                        onPress={() => ownerData.state && setShowOwnerCityPicker(true)}
                        disabled={!ownerData.state}
                      >
                        <Text style={[styles.pickerButtonText, !ownerData.state && styles.pickerButtonTextDisabled]}>
                          {ownerData.city
                            ? getCitiesForState(ownerData.state).find((c) => c._id === ownerData.city)?.name || 'Select City'
                            : ownerData.state
                            ? 'Select City'
                            : 'Select State first'}
                        </Text>
                        <Text style={[styles.pickerButtonIcon, !ownerData.state && styles.pickerButtonTextDisabled]}>▼</Text>
                      </TouchableOpacity>
                      <Modal
                        visible={showOwnerCityPicker}
                        transparent={true}
                        animationType="slide"
                        onRequestClose={() => setShowOwnerCityPicker(false)}
                      >
                        <Pressable
                          style={styles.modalOverlay}
                          onPress={() => setShowOwnerCityPicker(false)}
                        >
                          <View style={styles.modalBackdrop} />
                        </Pressable>
                        <View style={styles.modalContent}>
                          <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select City</Text>
                            <TouchableOpacity
                              onPress={() => setShowOwnerCityPicker(false)}
                              style={styles.closeButton}
                            >
                              <Text style={styles.closeButtonText}>✕</Text>
                            </TouchableOpacity>
                          </View>
                          <View style={styles.pickerModalContainer}>
                            <Picker
                              selectedValue={ownerData.city}
                              onValueChange={(value) => {
                                setOwnerData({ ...ownerData, city: value });
                                setTimeout(() => setShowOwnerCityPicker(false), 200);
                              }}
                              style={styles.pickerModal}
                              itemStyle={styles.pickerItem}
                            >
                              <Picker.Item label="Select City" value="" />
                              {getCitiesForState(ownerData.state).map((city) => (
                                <Picker.Item key={city._id} label={city.name} value={city._id} />
                              ))}
                            </Picker>
                          </View>
                        </View>
                      </Modal>
                    </>
                  ) : (
                    <View style={styles.pickerContainer}>
                      <Picker
                        selectedValue={ownerData.city}
                        onValueChange={(value) => setOwnerData({ ...ownerData, city: value })}
                        style={styles.picker}
                        dropdownIconColor={PRIMARY}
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
                    placeholderTextColor={SUBTLE_TEXT}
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
                    <ActivityIndicator color={BUTTON_TEXT} />
                  ) : (
                    <Text style={styles.buttonText}>Complete Profile</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (role === 'player') {
    return renderPlayerForm();
  }
  return renderOwnerForm();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: LIGHT_TEXT,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: SUBTLE_TEXT,
    textAlign: 'center',
  },
  form: {
    gap: 20,
    flex: 1,
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: PRIMARY,
  },
  input: {
    backgroundColor: FIELD_BG,
    borderWidth: 1,
    borderColor: FIELD_BORDER,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: LIGHT_TEXT,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: FIELD_BORDER,
    borderRadius: 12,
    backgroundColor: FIELD_BG,
    marginTop: 8,
    overflow: 'hidden',
  },
  picker: {
    color: LIGHT_TEXT,
    height: 50,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: FIELD_BG,
    borderWidth: 1,
    borderColor: FIELD_BORDER,
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  pickerButtonText: {
    fontSize: 16,
    color: LIGHT_TEXT,
    flex: 1,
  },
  pickerButtonTextDisabled: {
    color: SUBTLE_TEXT,
  },
  pickerButtonDisabled: {
    opacity: 0.5,
  },
  pickerButtonIcon: {
    fontSize: 12,
    color: PRIMARY,
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    maxHeight: '50%',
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
    color: LIGHT_TEXT,
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 24,
    color: LIGHT_TEXT,
    fontWeight: '300',
  },
  pickerModalContainer: {
    paddingVertical: 20,
  },
  pickerModal: {
    height: 200,
  },
  pickerItem: {
    color: LIGHT_TEXT,
    fontSize: 18,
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
    borderColor: FIELD_BORDER,
    backgroundColor: 'rgba(79,157,237,0.05)',
    alignItems: 'center',
  },
  radioButtonActive: {
    borderColor: PRIMARY,
    backgroundColor: 'rgba(79,157,237,0.18)',
  },
  radioText: {
    color: SUBTLE_TEXT,
    fontSize: 14,
  },
  radioTextActive: {
    color: PRIMARY,
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: BUTTON_BG,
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
    color: BUTTON_TEXT,
  },
});

