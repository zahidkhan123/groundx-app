import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Picker } from '@react-native-picker/picker';
import { serviceRequestsAPI, MaintainGroundData } from '../../api/serviceRequests';
import { groundsAPI } from '../../api/grounds';
import Toast from 'react-native-toast-message';

const SERVICE_CATEGORIES = [
  { label: 'Turf repair', value: 'TURF_REPAIR' },
  { label: 'Net replacement', value: 'NET_REPLACEMENT' },
  { label: 'Floodlight repair', value: 'FLOODLIGHT_REPAIR' },
  { label: 'Cleaning & maintenance', value: 'CLEANING_MAINTENANCE' },
  { label: 'Equipment upgrade', value: 'EQUIPMENT_UPGRADE' },
];

const URGENCY_LEVELS = [
  { label: 'Low', value: 'LOW' },
  { label: 'Medium', value: 'MEDIUM' },
  { label: 'High', value: 'HIGH' },
];

interface MaintainGroundFlowScreenProps {
  navigation: any;
}

interface Ground {
  _id: string;
  name: string;
  sportType: string;
  location: {
    city: string;
    area?: string;
  };
}

const MaintainGroundFlowScreen: React.FC<MaintainGroundFlowScreenProps> = ({
  navigation,
}) => {
  const [loading, setLoading] = useState(false);
  const [loadingGrounds, setLoadingGrounds] = useState(true);
  const [grounds, setGrounds] = useState<Ground[]>([]);
  const [formData, setFormData] = useState<Partial<MaintainGroundData>>({
    groundId: '',
    serviceCategory: undefined,
    urgency: undefined,
    notes: '',
  });

  useEffect(() => {
    loadGrounds();
  }, []);

  const loadGrounds = async () => {
    try {
      setLoadingGrounds(true);
      const response = await groundsAPI.getMyGrounds();
      console.log('getMyGrounds response:', response); // Debug log
      if (response.success) {
        // Backend returns: { success: true, data: { grounds: [...] } }
        // API function returns response.data, so we get: { success: true, data: { grounds: [...] } }
        // So we need to access response.data.grounds
        const groundsData = response.data?.grounds;
        if (Array.isArray(groundsData)) {
          setGrounds(groundsData);
          console.log('Grounds loaded:', groundsData.length); // Debug log
        } else {
          console.warn('Grounds data is not an array:', groundsData);
          setGrounds([]);
        }
      } else {
        console.warn('Response not successful:', response);
        setGrounds([]);
      }
    } catch (error: any) {
      console.error('Error loading grounds:', error);
      console.error('Error details:', error.response?.data || error.message);
      setGrounds([]);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || 'Failed to load grounds',
      });
    } finally {
      setLoadingGrounds(false);
    }
  };

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.groundId || !formData.serviceCategory || !formData.urgency) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please fill in all required fields',
      });
      return;
    }

    try {
      setLoading(true);
      const response = await serviceRequestsAPI.createMaintainGroundRequest(
        formData as MaintainGroundData
      );

      if (response.success) {
        navigation.replace('ServiceRequestSuccess', {
          message: 'Your maintenance request has been received. Our team will contact you shortly.',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || 'Failed to submit request',
      });
    } finally {
      setLoading(false);
    }
  };

  const selectedGround = Array.isArray(grounds) ? grounds.find((g) => g._id === formData.groundId) : undefined;

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Maintain Existing Ground</Text>
          <View style={styles.placeholder} />
        </View>

            {loadingGrounds ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#00ff7f" />
                <Text style={styles.loadingText}>Loading your grounds...</Text>
              </View>
            ) : (
              <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
              >
                <View style={styles.stepContainer}>
                  <Text style={styles.stepTitle}>Select Ground</Text>
                  <Text style={styles.stepDescription}>
                    Choose the ground that needs maintenance
                  </Text>
                  {!Array.isArray(grounds) || grounds.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Ionicons name="football-outline" size={48} color="#666" />
                  <Text style={styles.emptyText}>No grounds found</Text>
                  <Text style={styles.emptySubtext}>
                    You need to create a ground first
                  </Text>
                </View>
              ) : (
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={formData.groundId}
                    onValueChange={(value) => updateFormData('groundId', value)}
                    style={styles.picker}
                  >
                    <Picker.Item label="Select ground" value="" />
                    {Array.isArray(grounds) && grounds.map((ground) => (
                      <Picker.Item
                        key={ground._id}
                        label={`${ground.name} (${ground.sportType}) - ${ground.location.city}${ground.location.area ? `, ${ground.location.area}` : ''}`}
                        value={ground._id}
                      />
                    ))}
                  </Picker>
                </View>
              )}

              {selectedGround && (
                <View style={styles.groundInfo}>
                  <Text style={styles.groundInfoTitle}>Selected Ground:</Text>
                  <Text style={styles.groundInfoText}>{selectedGround.name}</Text>
                  <Text style={styles.groundInfoText}>
                    {selectedGround.sportType} • {selectedGround.location.city}
                    {selectedGround.location.area ? `, ${selectedGround.location.area}` : ''}
                  </Text>
                </View>
              )}

              <Text style={styles.stepTitle}>Service Category</Text>
              <Text style={styles.stepDescription}>
                What type of service do you need?
              </Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.serviceCategory}
                  onValueChange={(value) => updateFormData('serviceCategory', value)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select category" value="" />
                  {SERVICE_CATEGORIES.map((category) => (
                    <Picker.Item
                      key={category.value}
                      label={category.label}
                      value={category.value}
                    />
                  ))}
                </Picker>
              </View>

              <Text style={styles.stepTitle}>Urgency Level</Text>
              <Text style={styles.stepDescription}>
                How urgent is this request?
              </Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.urgency}
                  onValueChange={(value) => updateFormData('urgency', value)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select urgency" value="" />
                  {URGENCY_LEVELS.map((level) => (
                    <Picker.Item
                      key={level.value}
                      label={level.label}
                      value={level.value}
                    />
                  ))}
                </Picker>
              </View>

              <Text style={styles.stepTitle}>Additional Notes</Text>
              <Text style={styles.stepDescription}>
                Any additional information about the issue?
              </Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe the issue or requirements..."
                placeholderTextColor="#666"
                value={formData.notes}
                onChangeText={(value) => updateFormData('notes', value)}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
            </View>
          </ScrollView>
        )}

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.submitButton, (loading || !Array.isArray(grounds) || grounds.length === 0) && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading || !Array.isArray(grounds) || grounds.length === 0}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.submitButtonText}>Submit Request</Text>
            )}
          </TouchableOpacity>
        </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#999',
    marginTop: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  stepContainer: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 24,
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 16,
    color: '#999',
    marginBottom: 16,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 127, 0.2)',
  },
  textArea: {
    height: 120,
  },
  pickerContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 127, 0.2)',
    marginBottom: 24,
  },
  picker: {
    color: '#FFFFFF',
  },
  groundInfo: {
    backgroundColor: 'rgba(0, 255, 127, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 127, 0.3)',
  },
  groundInfoTitle: {
    fontSize: 14,
    color: '#00ff7f',
    fontWeight: '600',
    marginBottom: 8,
  },
  groundInfoText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#FFFFFF',
    marginTop: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  submitButton: {
    backgroundColor: '#00ff7f',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default MaintainGroundFlowScreen;

