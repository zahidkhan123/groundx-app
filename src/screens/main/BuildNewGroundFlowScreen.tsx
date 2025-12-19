import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Picker } from '@react-native-picker/picker';
import { serviceRequestsAPI, BuildNewGroundData } from '../../api/serviceRequests';
import Toast from 'react-native-toast-message';

const SPORTS = [
  { label: 'Cricket', value: 'cricket' },
  { label: 'Football', value: 'football' },
  { label: 'Futsal', value: 'futsal' },
  { label: 'Badminton', value: 'badminton' },
  { label: 'Padel', value: 'padel' },
  { label: 'Multi-sport', value: 'multi-sport' },
  { label: 'Hockey', value: 'hockey' },
  { label: 'Tennis', value: 'tennis' },
  { label: 'Basketball', value: 'basketball' },
  { label: 'Volleyball', value: 'volleyball' },
  { label: 'Others', value: 'others' },
];

const GROUND_TYPES = [
  { label: 'Indoor', value: 'INDOOR' },
  { label: 'Outdoor', value: 'OUTDOOR' },
];

const TIMELINES = [
  { label: 'Immediate', value: 'IMMEDIATE' },
  { label: '1-3 months', value: '1-3_MONTHS' },
  { label: '3+ months', value: '3+_MONTHS' },
];

interface BuildNewGroundFlowScreenProps {
  navigation: any;
}

const BuildNewGroundFlowScreen: React.FC<BuildNewGroundFlowScreenProps> = ({
  navigation,
}) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<BuildNewGroundData>>({
    sportType: '',
    city: '',
    area: '',
    groundType: undefined,
    estimatedSize: '',
    budgetRange: { min: 0, max: 1000000 },
    timeline: undefined,
    notes: '',
  });

  const totalSteps = 7;

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const updateBudgetRange = (type: 'min' | 'max', value: number) => {
    setFormData((prev) => ({
      ...prev,
      budgetRange: {
        ...prev.budgetRange!,
        [type]: value,
      },
    }));
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (!formData.sportType || !formData.city || !formData.area || !formData.groundType || !formData.timeline) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please fill in all required fields',
      });
      return;
    }

    if (!formData.budgetRange || formData.budgetRange.min >= formData.budgetRange.max) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Maximum budget must be greater than minimum budget',
      });
      return;
    }

    try {
      setLoading(true);
      const response = await serviceRequestsAPI.createBuildNewGroundRequest(
        formData as BuildNewGroundData
      );

      if (response.success) {
        navigation.replace('ServiceRequestSuccess', {
          message: 'Your request has been received. Our team will contact you shortly.',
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

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {Array.from({ length: totalSteps }).map((_, index) => (
        <View
          key={index}
          style={[
            styles.stepDot,
            index + 1 <= step && styles.stepDotActive,
          ]}
        />
      ))}
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Select Sport</Text>
      <Text style={styles.stepDescription}>Choose the sport for your ground</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={formData.sportType}
          onValueChange={(value) => updateFormData('sportType', value)}
          style={styles.picker}
        >
          <Picker.Item label="Select sport" value="" />
          {SPORTS.map((sport) => (
            <Picker.Item key={sport.value} label={sport.label} value={sport.value} />
          ))}
        </Picker>
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Select City & Area</Text>
      <Text style={styles.stepDescription}>Where do you want to build the ground?</Text>
      <TextInput
        style={styles.input}
        placeholder="City"
        placeholderTextColor="#666"
        value={formData.city}
        onChangeText={(value) => updateFormData('city', value)}
      />
      <TextInput
        style={styles.input}
        placeholder="Area"
        placeholderTextColor="#666"
        value={formData.area}
        onChangeText={(value) => updateFormData('area', value)}
      />
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Ground Type</Text>
      <Text style={styles.stepDescription}>Indoor or Outdoor?</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={formData.groundType}
          onValueChange={(value) => updateFormData('groundType', value)}
          style={styles.picker}
        >
          <Picker.Item label="Select type" value="" />
          {GROUND_TYPES.map((type) => (
            <Picker.Item key={type.value} label={type.label} value={type.value} />
          ))}
        </Picker>
      </View>
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Estimated Size (Optional)</Text>
      <Text style={styles.stepDescription}>Approximate size of the ground</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., 100m x 50m"
        placeholderTextColor="#666"
        value={formData.estimatedSize}
        onChangeText={(value) => updateFormData('estimatedSize', value)}
      />
    </View>
  );

  const renderStep5 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Budget Range</Text>
      <Text style={styles.stepDescription}>
        Enter your budget range in PKR
      </Text>
      <View style={styles.budgetContainer}>
        <View style={styles.budgetInputContainer}>
          <Text style={styles.budgetLabel}>Minimum Budget (PKR)</Text>
          <TextInput
            style={styles.budgetInput}
            placeholder="0"
            placeholderTextColor="#666"
            value={formData.budgetRange?.min?.toString() || '0'}
            onChangeText={(value) => {
              const numValue = parseInt(value) || 0;
              if (!isNaN(numValue) && numValue >= 0) {
                updateBudgetRange('min', numValue);
              }
            }}
            keyboardType="numeric"
          />
          <Text style={styles.budgetDisplay}>
            PKR {formData.budgetRange?.min.toLocaleString() || '0'}
          </Text>
        </View>
        <View style={styles.budgetInputContainer}>
          <Text style={styles.budgetLabel}>Maximum Budget (PKR)</Text>
          <TextInput
            style={styles.budgetInput}
            placeholder="1000000"
            placeholderTextColor="#666"
            value={formData.budgetRange?.max?.toString() || '1000000'}
            onChangeText={(value) => {
              const numValue = parseInt(value) || 0;
              if (!isNaN(numValue) && numValue >= 0) {
                updateBudgetRange('max', numValue);
              }
            }}
            keyboardType="numeric"
          />
          <Text style={styles.budgetDisplay}>
            PKR {formData.budgetRange?.max.toLocaleString() || '1,000,000'}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderStep6 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Timeline</Text>
      <Text style={styles.stepDescription}>When do you need this completed?</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={formData.timeline}
          onValueChange={(value) => updateFormData('timeline', value)}
          style={styles.picker}
        >
          <Picker.Item label="Select timeline" value="" />
          {TIMELINES.map((timeline) => (
            <Picker.Item
              key={timeline.value}
              label={timeline.label}
              value={timeline.value}
            />
          ))}
        </Picker>
      </View>
    </View>
  );

  const renderStep7 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Additional Notes</Text>
      <Text style={styles.stepDescription}>Any additional information?</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Enter any additional details..."
        placeholderTextColor="#666"
        value={formData.notes}
        onChangeText={(value) => updateFormData('notes', value)}
        multiline
        numberOfLines={6}
        textAlignVertical="top"
      />
    </View>
  );

  const renderStep = () => {
    switch (step) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      case 4:
        return renderStep4();
      case 5:
        return renderStep5();
      case 6:
        return renderStep6();
      case 7:
        return renderStep7();
      default:
        return null;
    }
  };

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Build New Ground</Text>
          <View style={styles.placeholder} />
        </View>

        {renderStepIndicator()}

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {renderStep()}
        </ScrollView>

        <View style={styles.footer}>
          {step > 1 && (
            <TouchableOpacity
              style={styles.backButtonFooter}
              onPress={handleBack}
              disabled={loading}
            >
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.nextButton, loading && styles.nextButtonDisabled]}
            onPress={step === totalSteps ? handleSubmit : handleNext}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.nextButtonText}>
                {step === totalSteps ? 'Submit' : 'Next'}
              </Text>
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
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 8,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#333',
  },
  stepDotActive: {
    backgroundColor: '#00ff7f',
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
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 16,
    color: '#999',
    marginBottom: 24,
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
    marginBottom: 16,
  },
  picker: {
    color: '#FFFFFF',
  },
  budgetContainer: {
    marginTop: 20,
    gap: 20,
  },
  budgetInputContainer: {
    marginBottom: 16,
  },
  budgetLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  budgetInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    color: '#FFFFFF',
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 127, 0.2)',
    marginBottom: 8,
  },
  budgetDisplay: {
    color: '#00ff7f',
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    gap: 12,
  },
  backButtonFooter: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    flex: 2,
    backgroundColor: '#00ff7f',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default BuildNewGroundFlowScreen;

