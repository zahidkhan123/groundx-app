// path: SportsHub/src/screens/main/CreateGroundScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { launchImageLibrary } from 'react-native-image-picker';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { groundsAPI, CreateGroundData } from '../../api/grounds';
import { getMyPlan, PlanUsage } from '../../api/plan';
import { getAppConfig, AppConfig } from '../../services/appConfig';
import uploadService from '../../services/uploadService';
import Toast from 'react-native-toast-message';

// Sports, facilities, states, cities will be loaded from app config

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

// Facilities will be loaded from app config

// Helper function to format time to HH:mm (24-hour format) for API
const formatTime24Hour = (date: Date): string => {
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

// Helper function to format time to 12-hour format (h:mm AM/PM) for display
const formatTime12Hour = (date: Date): string => {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const period = hours >= 12 ? 'PM' : 'AM';
  const hours12 = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
};

// Helper function to format 24-hour string to 12-hour format for display
const formatTimeString12Hour = (time24: string): string => {
  if (!time24 || !time24.includes(':')) {
    return time24;
  }
  const [hours, minutes] = time24.split(':').map(Number);
  if (isNaN(hours) || isNaN(minutes)) {
    return time24;
  }
  const period = hours >= 12 ? 'PM' : 'AM';
  const hours12 = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
};

// Helper function to parse 24-hour time string to Date
const parseTime = (timeString: string): Date => {
  if (!timeString || !timeString.includes(':')) {
    return new Date();
  }
  const [hours, minutes] = timeString.split(':').map(Number);
  const date = new Date();
  date.setHours(hours || 0, minutes || 0, 0, 0);
  return date;
};

interface PeakHourRule {
  start: string;
  end: string;
  adjustmentType: 'fixed' | 'percentage';
  adjustmentValue: number;
}

interface PeakDayRule {
  days: number[];
  adjustmentType: 'fixed' | 'percentage';
  adjustmentValue: number;
}

interface PeakHourRuleFormProps {
  initialData?: PeakHourRule;
  onSubmit: (rule: PeakHourRule) => void;
  onCancel: () => void;
  loading: boolean;
}

function PeakHourRuleForm({ initialData, onSubmit, onCancel, loading }: PeakHourRuleFormProps) {
  const [start, setStart] = useState(initialData?.start || '');
  const [end, setEnd] = useState(initialData?.end || '');
  const [adjustmentType, setAdjustmentType] = useState<'fixed' | 'percentage'>(initialData?.adjustmentType || 'fixed');
  const [adjustmentValue, setAdjustmentValue] = useState(initialData?.adjustmentValue.toString() || '');
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [startTimeDate, setStartTimeDate] = useState(initialData?.start ? parseTime(initialData.start) : new Date());
  const [endTimeDate, setEndTimeDate] = useState(initialData?.end ? parseTime(initialData.end) : new Date());

  const handleStartTimeChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowStartTimePicker(false);
    }
    if (selectedDate) {
      setStartTimeDate(selectedDate);
      // Save in 24-hour format for API
      setStart(formatTime24Hour(selectedDate));
    }
    if (Platform.OS === 'ios' && event.type === 'dismissed') {
      setShowStartTimePicker(false);
    }
  };

  const handleEndTimeChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowEndTimePicker(false);
    }
    if (selectedDate) {
      setEndTimeDate(selectedDate);
      // Save in 24-hour format for API
      setEnd(formatTime24Hour(selectedDate));
    }
    if (Platform.OS === 'ios' && event.type === 'dismissed') {
      setShowEndTimePicker(false);
    }
  };

  const handleSubmit = () => {
    if (!start || !end || !adjustmentValue) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please fill in all fields',
      });
      return;
    }
    onSubmit({
      start,
      end,
      adjustmentType,
      adjustmentValue: parseFloat(adjustmentValue),
    });
  };

  return (
    <View style={styles.ruleFormContainer}>
      <Text style={styles.label}>Start Time</Text>
      <TouchableOpacity
        style={[styles.input, styles.timeInput]}
        onPress={() => setShowStartTimePicker(true)}
      >
        <Text style={styles.timeText}>
          {start ? formatTimeString12Hour(start) : 'Select start time'}
        </Text>
        <Icon name="time-outline" size={20} color="#00FFA3" />
      </TouchableOpacity>
      {showStartTimePicker && (
        <DateTimePicker
          value={startTimeDate}
          mode="time"
          is24Hour={false}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleStartTimeChange}
        />
      )}
      
      <Text style={styles.label}>End Time</Text>
      <TouchableOpacity
        style={[styles.input, styles.timeInput]}
        onPress={() => setShowEndTimePicker(true)}
      >
        <Text style={styles.timeText}>
          {end ? formatTimeString12Hour(end) : 'Select end time'}
        </Text>
        <Icon name="time-outline" size={20} color="#00FFA3" />
      </TouchableOpacity>
      {showEndTimePicker && (
        <DateTimePicker
          value={endTimeDate}
          mode="time"
          is24Hour={false}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleEndTimeChange}
        />
      )}
      
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={adjustmentType}
          onValueChange={(value: 'fixed' | 'percentage') => setAdjustmentType(value)}
          style={styles.picker}
          dropdownIconColor="#00FFA3"
        >
          <Picker.Item label="Fixed Amount" value="fixed" />
          <Picker.Item label="Percentage" value="percentage" />
        </Picker>
      </View>
      <TextInput
        style={styles.input}
        placeholder={adjustmentType === 'fixed' ? 'Amount (PKR/hour)' : 'Percentage (%)'}
        placeholderTextColor="#fff"
        value={adjustmentValue}
        onChangeText={setAdjustmentValue}
        keyboardType="numeric"
      />
      <View style={styles.formActions}>
        <TouchableOpacity style={styles.submitRuleButton} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.submitRuleButtonText}>{initialData ? 'Update' : 'Add'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelRuleButton} onPress={onCancel} disabled={loading}>
          <Text style={styles.cancelRuleButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

interface PeakDayRuleFormProps {
  initialData?: PeakDayRule;
  onSubmit: (rule: PeakDayRule) => void;
  onCancel: () => void;
  loading: boolean;
}

function PeakDayRuleForm({ initialData, onSubmit, onCancel, loading }: PeakDayRuleFormProps) {
  const [selectedDays, setSelectedDays] = useState<number[]>(initialData?.days || []);
  const [adjustmentType, setAdjustmentType] = useState<'fixed' | 'percentage'>(initialData?.adjustmentType || 'fixed');
  const [adjustmentValue, setAdjustmentValue] = useState(initialData?.adjustmentValue.toString() || '');

  const toggleDay = (day: number) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = () => {
    if (selectedDays.length === 0 || !adjustmentValue) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please select at least one day and fill in adjustment value',
      });
      return;
    }
    onSubmit({
      days: selectedDays,
      adjustmentType,
      adjustmentValue: parseFloat(adjustmentValue),
    });
  };

  return (
    <View style={styles.ruleFormContainer}>
      <Text style={styles.label}>Select Days</Text>
      <View style={styles.daysContainer}>
        {DAYS_OF_WEEK.map((day) => (
          <TouchableOpacity
            key={day.value}
            style={[
              styles.dayButton,
              selectedDays.includes(day.value) && styles.dayButtonSelected,
            ]}
            onPress={() => toggleDay(day.value)}
          >
            <Text
              style={[
                styles.dayButtonText,
                selectedDays.includes(day.value) && styles.dayButtonTextSelected,
              ]}
            >
              {day.label.substring(0, 3)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={adjustmentType}
          onValueChange={(value: 'fixed' | 'percentage') => setAdjustmentType(value)}
          style={styles.picker}
          dropdownIconColor="#00FFA3"
        >
          <Picker.Item label="Fixed Amount" value="fixed" />
          <Picker.Item label="Percentage" value="percentage" />
        </Picker>
      </View>
      <TextInput
        style={styles.input}
        placeholder={adjustmentType === 'fixed' ? 'Amount (PKR)' : 'Percentage (%)'}
        placeholderTextColor="#fff"
        value={adjustmentValue}
        onChangeText={setAdjustmentValue}
        keyboardType="numeric"
      />
      <View style={styles.formActions}>
        <TouchableOpacity style={styles.submitRuleButton} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.submitRuleButtonText}>{initialData ? 'Update' : 'Add'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelRuleButton} onPress={onCancel} disabled={loading}>
          <Text style={styles.cancelRuleButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

interface CreateGroundScreenProps {
  navigation: any;
}

export default function CreateGroundScreen({ navigation }: CreateGroundScreenProps) {
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [editingPeakHourRule, setEditingPeakHourRule] = useState<number | null>(null);
  const [editingPeakDayRule, setEditingPeakDayRule] = useState<number | null>(null);
  
  // Time picker states
  const [showPeakStartTimePicker, setShowPeakStartTimePicker] = useState(false);
  const [showPeakEndTimePicker, setShowPeakEndTimePicker] = useState(false);
  const [showAvailabilityStartTimePicker, setShowAvailabilityStartTimePicker] = useState(false);
  const [showAvailabilityEndTimePicker, setShowAvailabilityEndTimePicker] = useState(false);
  const [showRuleStartTimePicker, setShowRuleStartTimePicker] = useState(false);
  const [showRuleEndTimePicker, setShowRuleEndTimePicker] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sportType: '',
    otherSportType: '', // ADD FIELD FOR OTHER SPORT
    description: '',
    location: {
      address: '',
      city: '',
      state: '',
      country: 'Pakistan',
      coordinates: {
        latitude: '',
        longitude: '',
      },
    },
    contact: {
      phone: '',
      email: '',
      whatsapp: '',
    },
    pricing: {
      basePrice: '',
      currency: 'PKR',
      peakHours: {
        enabled: false,
        start: '',
        end: '',
        multiplier: '1.5',
      },
      peakHourRules: [] as Array<{
        start: string;
        end: string;
        adjustmentType: 'fixed' | 'percentage';
        adjustmentValue: number;
      }>,
      peakDayRules: [] as Array<{
        days: number[];
        adjustmentType: 'fixed' | 'percentage';
        adjustmentValue: number;
      }>,
    },
    availability: {
      daysOfWeek: [] as number[],
      startTime: '',
      endTime: '',
    },
    facilities: [] as string[],
    cancellationPolicy: 'moderate' as 'flexible' | 'moderate' | 'strict',
    images: [] as Array<string | { url: string; key: string }>,
    isFeatured: false,
    isSponsored: false,
  });
  
  const [planUsage, setPlanUsage] = useState<{ featuredUsed: number; featuredLimit: number; sponsoredUsed: number; sponsoredLimit: number } | null>(null);
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [selectedState, setSelectedState] = useState<string>('');
  
  // Fetch plan usage and app config on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch plan usage
        const planResponse = await getMyPlan();
        if (planResponse && planResponse.usage) {
          setPlanUsage({
            featuredUsed: planResponse.usage.featuredUsed || 0,
            featuredLimit: planResponse.usage.featuredLimit || 0,
            sponsoredUsed: planResponse.usage.sponsoredUsed || 0,
            sponsoredLimit: planResponse.usage.sponsoredLimit || 0,
          });
        }
        
        // Fetch app config
        const config = await getAppConfig();
        setAppConfig(config);
      } catch (error) {
        console.error('Failed to fetch data:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load configuration. Please try again.',
        });
      } finally {
        setLoadingConfig(false);
      }
    };
    fetchData();
  }, []);

  // Get cities for selected state
  const getCitiesForState = (stateId: string) => {
    if (!appConfig || !stateId) return [];
    const state = appConfig.states.find((s) => s._id === stateId);
    return state?.cities || [];
  };

  // Get sports list from config
  const getSportsList = () => {
    if (!appConfig) return [];
    return appConfig.sports.map((sport) => ({
      value: sport._id,
      label: sport.name,
    }));
  };

  // Get facilities list from config
  const getFacilitiesList = () => {
    if (!appConfig) return [];
    return appConfig.facilities.map((facility) => facility.name);
  };

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const parts = field.split('.');
      setFormData((prev) => {
        const newData = { ...prev };
        let current: any = newData;
        for (let i = 0; i < parts.length - 1; i++) {
          current = current[parts[i]] = { ...current[parts[i]] };
        }
        current[parts[parts.length - 1]] = value;
        return newData;
      });
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleDayToggle = (day: number) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        daysOfWeek: prev.availability.daysOfWeek.includes(day)
          ? prev.availability.daysOfWeek.filter((d) => d !== day)
          : [...prev.availability.daysOfWeek, day],
      },
    }));
  };

  const handleFacilityToggle = (facility: string) => {
    setFormData((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter((f) => f !== facility)
        : [...prev.facilities, facility],
    }));
  };

  const handleImagePicker = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 10,
        includeBase64: false, // Not needed for FormData uploads
      },
      async (response) => {
        // Handle user cancellation
        if (response.didCancel) {
          return;
        }

        // Handle errors from image picker
        if (response.errorCode) {
          Toast.show({
            type: 'error',
            text1: 'Image Picker Error',
            text2: response.errorMessage || 'Failed to open image picker',
          });
          return;
        }

        if (response.assets && response.assets.length > 0) {
          setUploadingImages(true);
          try {
            // Match website pattern: upload files one by one
            // Website: const result = await uploadAPI.uploadFile(file, 'grounds');
            //          return { url: result.data.url, key: result.data.key };
            
            const uris = response.assets.map((asset) => asset.uri || '').filter(Boolean);
            
            if (uris.length === 0) {
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'No images selected',
              });
              setUploadingImages(false);
              return;
            }

            Toast.show({
              type: 'info',
              text1: 'Uploading...',
              text2: `Uploading ${uris.length} image(s)`,
            });

            // Upload images - matches website's uploadAPI.uploadFile pattern
            // Use 'uploads' as default folder (or remove folder parameter if you don't use folders in S3)
            const uploadResult = await uploadService.uploadImages(uris, 'uploads', response.assets);

            if (uploadResult.success && uploadResult.data && uploadResult.data.length > 0) {
              // Filter and map valid images - matching website pattern
              // Website: const validImages = uploadedImages.filter((img): img is { url: string; key: string } => img !== null);
              const uploadedImages = uploadResult.data
                .filter((item: any) => item && item.url && item.key)
                .map((item: any) => ({
                  url: item.url,
                  key: item.key,
                }));
              
              if (uploadedImages.length > 0) {
                // Match website: setFormData((prev) => ({ ...prev, images: [...prev.images, ...validImages] }));
                setFormData((prev) => ({
                  ...prev,
                  images: [...prev.images, ...uploadedImages],
                }));
                Toast.show({
                  type: 'success',
                  text1: 'Success',
                  text2: `Successfully uploaded ${uploadedImages.length} image(s)`,
                });
              } else {
                Toast.show({
                  type: 'error',
                  text1: 'Upload Failed',
                  text2: 'No valid images were uploaded',
                });
              }
            } else {
              Toast.show({
                type: 'error',
                text1: 'Upload Failed',
                text2: uploadResult.message || 'Failed to upload images',
              });
            }
          } catch (error: any) {
            console.error('Error uploading images:', error);
            Toast.show({
              type: 'error',
              text1: 'Error',
              text2: error?.userMessage || error?.message || error?.response?.data?.message || 'Failed to upload images',
            });
          } finally {
            setUploadingImages(false);
          }
        }
      }
    );
  };

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.name || !formData.sportType) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please fill in all required fields',
      });
      return;
    }

    if (
      formData.sportType === 'others' &&
      (!formData.otherSportType || formData.otherSportType.trim().length === 0)
    ) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please specify the sport name for "Others"',
      });
      return;
    }

    if (!formData.location.address || !formData.location.state || !formData.location.city) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please provide address, state, and city',
      });
      return;
    }

    if (!formData.contact.phone) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please provide contact phone number',
      });
      return;
    }

    if (!formData.pricing.basePrice) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please provide base price',
      });
      return;
    }

    if (formData.availability.daysOfWeek.length === 0) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please select at least one day of availability',
      });
      return;
    }

    if (!formData.availability.startTime || !formData.availability.endTime) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please provide availability start and end time',
      });
      return;
    }

    setLoading(true);
    try {
      const groundData: CreateGroundData = {
        name: formData.name,
        // if sportType is 'others', send the value in otherSportType
        sportType:
          formData.sportType === 'others'
            ? formData.otherSportType
              ? formData.otherSportType
              : 'Other'
            : formData.sportType,
        description: formData.description || undefined,
        location: {
          address: formData.location.address,
          city: formData.location.city,
          state: formData.location.state,
          country: formData.location.country,
          coordinates:
            formData.location.coordinates.latitude && formData.location.coordinates.longitude
              ? {
                  latitude: parseFloat(formData.location.coordinates.latitude),
                  longitude: parseFloat(formData.location.coordinates.longitude),
                }
              : undefined,
        },
        contact: {
          phone: formData.contact.phone,
          email: formData.contact.email || undefined,
          whatsapp: formData.contact.whatsapp || undefined,
        },
        pricing: {
          basePrice: parseFloat(formData.pricing.basePrice),
          currency: formData.pricing.currency,
          peakHours: formData.pricing.peakHours.enabled
            ? {
                start: formData.pricing.peakHours.start,
                end: formData.pricing.peakHours.end,
                multiplier: parseFloat(formData.pricing.peakHours.multiplier),
              }
            : undefined,
          peakHourRules: formData.pricing.peakHourRules.length > 0 ? formData.pricing.peakHourRules : undefined,
          peakDayRules: formData.pricing.peakDayRules.length > 0 ? formData.pricing.peakDayRules : undefined,
        },
        availability: {
          daysOfWeek: formData.availability.daysOfWeek,
          startTime: formData.availability.startTime,
          endTime: formData.availability.endTime,
        },
        facilities: formData.facilities,
        cancellationPolicy: formData.cancellationPolicy,
        images: formData.images.map((img) =>
          typeof img === 'string'
            ? { url: img, key: `grounds/${Date.now()}-${Math.random()}.jpg` }
            : img
        ),
        isFeatured: formData.isFeatured,
        isSponsored: formData.isSponsored,
      };

      const response = await groundsAPI.createGround(groundData);

      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Ground created successfully! You can submit it for approval.',
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to create ground',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to create ground',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Ground</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Basic Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>
            <TextInput
              style={styles.input}
              placeholder="Ground Name *"
              placeholderTextColor="#fff"
              value={formData.name}
              onChangeText={(value) => handleInputChange('name', value)}
            />
            <View style={styles.pickerContainer}>
              <Text style={styles.pickerLabel}>Sport Type *</Text>
              {loadingConfig ? (
                <ActivityIndicator size="small" color="#00FFA3" style={{ marginVertical: 10 }} />
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {getSportsList().map((sport) => (
                    <TouchableOpacity
                      key={sport.value}
                      style={[
                        styles.chip,
                        formData.sportType === sport.value && styles.chipSelected,
                      ]}
                      onPress={() => handleInputChange('sportType', sport.value)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          formData.sportType === sport.value && styles.chipTextSelected,
                        ]}
                      >
                        {sport.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Description"
              placeholderTextColor="#fff"
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Location */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Location</Text>
            <TextInput
              style={styles.input}
              placeholder="Address *"
              placeholderTextColor="#fff"
              value={formData.location.address}
              onChangeText={(value) => handleInputChange('location.address', value)}
            />
            <View style={styles.row}>
              <View style={styles.halfInput}>
                <Text style={styles.pickerLabel}>State *</Text>
                {loadingConfig ? (
                  <ActivityIndicator size="small" color="#00FFA3" style={{ marginVertical: 10 }} />
                ) : (
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={formData.location.state}
                      onValueChange={(value) => {
                        handleInputChange('location.state', value);
                        handleInputChange('location.city', '');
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
              <View style={styles.halfInput}>
                <Text style={styles.pickerLabel}>City *</Text>
                {loadingConfig ? (
                  <ActivityIndicator size="small" color="#00FFA3" style={{ marginVertical: 10 }} />
                ) : (
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={formData.location.city}
                      onValueChange={(value) => handleInputChange('location.city', value)}
                      style={styles.picker}
                      dropdownIconColor="#00FFA3"
                      enabled={!!formData.location.state}
                    >
                      <Picker.Item label={formData.location.state ? "Select City" : "Select State first"} value="" />
                      {getCitiesForState(formData.location.state).map((city) => (
                        <Picker.Item key={city._id} label={city.name} value={city._id} />
                      ))}
                    </Picker>
                  </View>
                )}
              </View>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Country"
              placeholderTextColor="#fff"
              value={formData.location.country}
              onChangeText={(value) => handleInputChange('location.country', value)}
            />
          </View>

          {/* Contact */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Contact Information</Text>
            <TextInput
              style={styles.input}
              placeholder="Phone *"
              placeholderTextColor="#fff"
              value={formData.contact.phone}
              onChangeText={(value) => handleInputChange('contact.phone', value)}
              keyboardType="phone-pad"
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#fff"
              value={formData.contact.email}
              onChangeText={(value) => handleInputChange('contact.email', value)}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="WhatsApp"
              placeholderTextColor="#fff"
              value={formData.contact.whatsapp}
              onChangeText={(value) => handleInputChange('contact.whatsapp', value)}
              keyboardType="phone-pad"
            />
          </View>

          {/* Pricing */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pricing</Text>
            <TextInput
              style={styles.input}
              placeholder="Base Price per Hour (PKR) *"
              placeholderTextColor="#fff"
              value={formData.pricing.basePrice}
              onChangeText={(value) => handleInputChange('pricing.basePrice', value)}
              keyboardType="numeric"
            />
            
            {/* Simple Peak Hours */}
            <View style={styles.subSection}>
              <View style={styles.checkboxContainer}>
                <TouchableOpacity
                  style={styles.checkbox}
                  onPress={() => {
                    handleInputChange('pricing.peakHours.enabled', !formData.pricing.peakHours.enabled);
                  }}
                >
                  <Icon
                    name={formData.pricing.peakHours.enabled ? 'checkbox' : 'square-outline'}
                    size={24}
                    color={formData.pricing.peakHours.enabled ? '#00FFA3' : '#999'}
                  />
                  <Text style={styles.checkboxLabel}>Enable Peak Hours Pricing</Text>
                </TouchableOpacity>
              </View>

              {formData.pricing.peakHours.enabled && (
                <View style={styles.peakHoursContainer}>
                  <View style={styles.halfInput}>
                    <Text style={styles.label}>Peak Start Time</Text>
                    <TouchableOpacity
                      style={[styles.input, styles.timeInput]}
                      onPress={() => setShowPeakStartTimePicker(true)}
                    >
                      <Text style={styles.timeText}>
                        {formData.pricing.peakHours.start
                          ? formatTimeString12Hour(formData.pricing.peakHours.start)
                          : 'Select start time'}
                      </Text>
                      <Icon name="time-outline" size={20} color="#00FFA3" />
                    </TouchableOpacity>
                    {showPeakStartTimePicker && (
                      <DateTimePicker
                        value={formData.pricing.peakHours.start ? parseTime(formData.pricing.peakHours.start) : new Date()}
                        mode="time"
                        is24Hour={false}
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={(event, selectedDate) => {
                          if (Platform.OS === 'android') {
                            setShowPeakStartTimePicker(false);
                          }
                          if (selectedDate) {
                            // Save in 24-hour format for API
                            handleInputChange('pricing.peakHours.start', formatTime24Hour(selectedDate));
                          }
                          if (Platform.OS === 'ios' && event.type === 'dismissed') {
                            setShowPeakStartTimePicker(false);
                          }
                        }}
                      />
                    )}
                  </View>

                  <View style={styles.halfInput}>
                    <Text style={styles.label}>Peak End Time</Text>
                    <TouchableOpacity
                      style={[styles.input, styles.timeInput]}
                      onPress={() => setShowPeakEndTimePicker(true)}
                    >
                      <Text style={styles.timeText}>
                        {formData.pricing.peakHours.end
                          ? formatTimeString12Hour(formData.pricing.peakHours.end)
                          : 'Select end time'}
                      </Text>
                      <Icon name="time-outline" size={20} color="#00FFA3" />
                    </TouchableOpacity>
                    {showPeakEndTimePicker && (
                      <DateTimePicker
                        value={formData.pricing.peakHours.end ? parseTime(formData.pricing.peakHours.end) : new Date()}
                        mode="time"
                        is24Hour={false}
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={(event, selectedDate) => {
                          if (Platform.OS === 'android') {
                            setShowPeakEndTimePicker(false);
                          }
                          if (selectedDate) {
                            // Save in 24-hour format for API
                            handleInputChange('pricing.peakHours.end', formatTime24Hour(selectedDate));
                          }
                          if (Platform.OS === 'ios' && event.type === 'dismissed') {
                            setShowPeakEndTimePicker(false);
                          }
                        }}
                      />
                    )}
                  </View>

                  <View style={styles.halfInput}>
                    <Text style={styles.label}>Multiplier</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="1.5"
                      placeholderTextColor="#fff"
                      value={formData.pricing.peakHours.multiplier}
                      onChangeText={(value) => handleInputChange('pricing.peakHours.multiplier', value)}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              )}
            </View>
            
            {/* Peak Hour Rules */}
            <View style={styles.subSection}>
              <Text style={styles.subSectionTitle}>Peak Hour Rules</Text>
              <Text style={styles.subSectionDescription}>
                Set different pricing for specific time periods
              </Text>
              {formData.pricing.peakHourRules.map((rule, index) => (
                <View key={index} style={styles.ruleCard}>
                  <View style={styles.ruleHeader}>
                    <Text style={styles.ruleText}>
                      {rule.start} - {rule.end}
                    </Text>
                    <Text style={styles.ruleText}>
                      {rule.adjustmentType === 'fixed'
                        ? `+${rule.adjustmentValue} PKR`
                        : `+${rule.adjustmentValue}%`}
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        const newRules = [...formData.pricing.peakHourRules];
                        newRules.splice(index, 1);
                        handleInputChange('pricing.peakHourRules', newRules);
                      }}
                    >
                      <Icon name="trash-outline" size={20} color="#FF3B30" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
              {editingPeakHourRule === null && (
                <TouchableOpacity
                  style={styles.addRuleButton}
                  onPress={() => setEditingPeakHourRule(-1)}
                >
                  <Icon name="add-circle-outline" size={20} color="#00FFA3" />
                  <Text style={styles.addRuleButtonText}>Add Peak Hour Rule</Text>
                </TouchableOpacity>
              )}
              {editingPeakHourRule !== null && (
                <PeakHourRuleForm
                  initialData={editingPeakHourRule >= 0 ? formData.pricing.peakHourRules[editingPeakHourRule] : undefined}
                  onSubmit={(rule) => {
                    const newRules = [...formData.pricing.peakHourRules];
                    if (editingPeakHourRule >= 0) {
                      newRules[editingPeakHourRule] = rule;
                    } else {
                      newRules.push(rule);
                    }
                    handleInputChange('pricing.peakHourRules', newRules);
                    setEditingPeakHourRule(null);
                  }}
                  onCancel={() => setEditingPeakHourRule(null)}
                  loading={false}
                />
              )}
            </View>

            {/* Peak Day Rules */}
            <View style={styles.subSection}>
              <Text style={styles.subSectionTitle}>Peak Day Rules</Text>
              <Text style={styles.subSectionDescription}>
                Set different pricing for specific days of the week
              </Text>
              {formData.pricing.peakDayRules.map((rule, index) => (
                <View key={index} style={styles.ruleCard}>
                  <View style={styles.ruleHeader}>
                    <Text style={styles.ruleText}>
                      {rule.days.map((d) => DAYS_OF_WEEK.find((day) => day.value === d)?.label.substring(0, 3)).join(', ')}
                    </Text>
                    <Text style={styles.ruleText}>
                      {rule.adjustmentType === 'fixed'
                        ? `+${rule.adjustmentValue} PKR`
                        : `+${rule.adjustmentValue}%`}
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        const newRules = [...formData.pricing.peakDayRules];
                        newRules.splice(index, 1);
                        handleInputChange('pricing.peakDayRules', newRules);
                      }}
                    >
                      <Icon name="trash-outline" size={20} color="#FF3B30" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
              {editingPeakDayRule === null && (
                <TouchableOpacity
                  style={styles.addRuleButton}
                  onPress={() => setEditingPeakDayRule(-1)}
                >
                  <Icon name="add-circle-outline" size={20} color="#00FFA3" />
                  <Text style={styles.addRuleButtonText}>Add Peak Day Rule</Text>
                </TouchableOpacity>
              )}
              {editingPeakDayRule !== null && (
                <PeakDayRuleForm
                  initialData={editingPeakDayRule >= 0 ? formData.pricing.peakDayRules[editingPeakDayRule] : undefined}
                  onSubmit={(rule) => {
                    const newRules = [...formData.pricing.peakDayRules];
                    if (editingPeakDayRule >= 0) {
                      newRules[editingPeakDayRule] = rule;
                    } else {
                      newRules.push(rule);
                    }
                    handleInputChange('pricing.peakDayRules', newRules);
                    setEditingPeakDayRule(null);
                  }}
                  onCancel={() => setEditingPeakDayRule(null)}
                  loading={false}
                />
              )}
            </View>
          </View>

          {/* Availability */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Availability</Text>
            <Text style={styles.label}>Days of Week *</Text>
            <View style={styles.daysContainer}>
              {DAYS_OF_WEEK.map((day) => (
                <TouchableOpacity
                  key={day.value}
                  style={[
                    styles.dayButton,
                    formData.availability.daysOfWeek.includes(day.value) &&
                      styles.dayButtonSelected,
                  ]}
                  onPress={() => handleDayToggle(day.value)}
                >
                  <Text
                    style={[
                      styles.dayButtonText,
                      formData.availability.daysOfWeek.includes(day.value) &&
                        styles.dayButtonTextSelected,
                    ]}
                  >
                    {day.label.substring(0, 3)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.row}>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Start Time *</Text>
                <TouchableOpacity
                  style={[styles.input, styles.timeInput]}
                  onPress={() => setShowAvailabilityStartTimePicker(true)}
                >
                  <Text style={styles.timeText}>
                    {formData.availability.startTime
                      ? formatTimeString12Hour(formData.availability.startTime)
                      : 'Select start time'}
                  </Text>
                  <Icon name="time-outline" size={20} color="#00FFA3" />
                </TouchableOpacity>
                {showAvailabilityStartTimePicker && (
                  <DateTimePicker
                    value={formData.availability.startTime ? parseTime(formData.availability.startTime) : new Date()}
                    mode="time"
                    is24Hour={false}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selectedDate) => {
                      if (Platform.OS === 'android') {
                        setShowAvailabilityStartTimePicker(false);
                      }
                      if (selectedDate) {
                        // Save in 24-hour format for API
                        handleInputChange('availability.startTime', formatTime24Hour(selectedDate));
                      }
                      if (Platform.OS === 'ios' && event.type === 'dismissed') {
                        setShowAvailabilityStartTimePicker(false);
                      }
                    }}
                  />
                )}
              </View>
              <View style={styles.halfInput}>
                <Text style={styles.label}>End Time *</Text>
                <TouchableOpacity
                  style={[styles.input, styles.timeInput]}
                  onPress={() => setShowAvailabilityEndTimePicker(true)}
                >
                  <Text style={styles.timeText}>
                    {formData.availability.endTime
                      ? formatTimeString12Hour(formData.availability.endTime)
                      : 'Select end time'}
                  </Text>
                  <Icon name="time-outline" size={20} color="#00FFA3" />
                </TouchableOpacity>
                {showAvailabilityEndTimePicker && (
                  <DateTimePicker
                    value={formData.availability.endTime ? parseTime(formData.availability.endTime) : new Date()}
                    mode="time"
                    is24Hour={false}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selectedDate) => {
                      if (Platform.OS === 'android') {
                        setShowAvailabilityEndTimePicker(false);
                      }
                      if (selectedDate) {
                        // Save in 24-hour format for API
                        handleInputChange('availability.endTime', formatTime24Hour(selectedDate));
                      }
                      if (Platform.OS === 'ios' && event.type === 'dismissed') {
                        setShowAvailabilityEndTimePicker(false);
                      }
                    }}
                  />
                )}
              </View>
            </View>
          </View>

          {/* Facilities */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Facilities</Text>
            {loadingConfig ? (
              <ActivityIndicator size="small" color="#00FFA3" style={{ marginVertical: 20 }} />
            ) : (
              <View style={styles.facilitiesContainer}>
                {getFacilitiesList().map((facility) => (
                  <TouchableOpacity
                    key={facility}
                    style={[
                      styles.facilityChip,
                      formData.facilities.includes(facility) && styles.facilityChipSelected,
                    ]}
                    onPress={() => handleFacilityToggle(facility)}
                  >
                    <Text
                      style={[
                        styles.facilityChipText,
                        formData.facilities.includes(facility) && styles.facilityChipTextSelected,
                      ]}
                    >
                      {facility.replace('_', ' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Featured & Sponsored Options */}
          {planUsage && (planUsage.featuredLimit > 0 || planUsage.sponsoredLimit > 0) && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Promotion Options</Text>
              <Text style={styles.label}>Make your ground stand out with premium visibility</Text>
              
              {planUsage.featuredLimit > 0 && (
                <TouchableOpacity
                  style={[
                    styles.promotionCard,
                    formData.isFeatured && styles.promotionCardSelected,
                    planUsage.featuredUsed >= planUsage.featuredLimit && styles.promotionCardDisabled,
                  ]}
                  onPress={() => {
                    if (planUsage.featuredUsed < planUsage.featuredLimit) {
                      handleInputChange('isFeatured', !formData.isFeatured);
                    } else {
                      Toast.show({
                        type: 'error',
                        text1: 'Limit Reached',
                        text2: `You've used all ${planUsage.featuredLimit} featured slots. Upgrade your plan for more.`,
                      });
                    }
                  }}
                  disabled={planUsage.featuredUsed >= planUsage.featuredLimit}
                >
                  <View style={styles.promotionContent}>
                    <Icon 
                      name={formData.isFeatured ? 'star' : 'star-outline'} 
                      size={24} 
                      color={formData.isFeatured ? '#FFD700' : '#00FFA3'} 
                    />
                    <View style={styles.promotionTextContainer}>
                      <Text style={styles.promotionTitle}>Featured Listing</Text>
                      <Text style={styles.promotionDescription}>
                        Get priority visibility in search results
                      </Text>
                      <Text style={styles.promotionLimit}>
                        {planUsage.featuredUsed} / {planUsage.featuredLimit} used
                      </Text>
                    </View>
                  </View>
                  {formData.isFeatured && (
                    <Icon name="checkmark-circle" size={24} color="#00FFA3" />
                  )}
                </TouchableOpacity>
              )}

              {planUsage.sponsoredLimit > 0 && (
                <TouchableOpacity
                  style={[
                    styles.promotionCard,
                    formData.isSponsored && styles.promotionCardSelected,
                    planUsage.sponsoredUsed >= planUsage.sponsoredLimit && styles.promotionCardDisabled,
                  ]}
                  onPress={() => {
                    if (planUsage.sponsoredUsed < planUsage.sponsoredLimit) {
                      handleInputChange('isSponsored', !formData.isSponsored);
                    } else {
                      Toast.show({
                        type: 'error',
                        text1: 'Limit Reached',
                        text2: `You've used all ${planUsage.sponsoredLimit} sponsored slots. Upgrade your plan for more.`,
                      });
                    }
                  }}
                  disabled={planUsage.sponsoredUsed >= planUsage.sponsoredLimit}
                >
                  <View style={styles.promotionContent}>
                    <Icon 
                      name={formData.isSponsored ? 'flash' : 'flash-outline'} 
                      size={24} 
                      color={formData.isSponsored ? '#FFD700' : '#00FFA3'} 
                    />
                    <View style={styles.promotionTextContainer}>
                      <Text style={styles.promotionTitle}>Sponsored Listing</Text>
                      <Text style={styles.promotionDescription}>
                        Premium placement at the top of listings
                      </Text>
                      <Text style={styles.promotionLimit}>
                        {planUsage.sponsoredUsed} / {planUsage.sponsoredLimit} used
                      </Text>
                    </View>
                  </View>
                  {formData.isSponsored && (
                    <Icon name="checkmark-circle" size={24} color="#00FFA3" />
                  )}
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Images */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Images</Text>
            <TouchableOpacity
              style={styles.imagePickerButton}
              onPress={handleImagePicker}
              disabled={uploadingImages}
            >
              {uploadingImages ? (
                <ActivityIndicator color="#00FFA3" />
              ) : (
                <>
                  <Icon name="camera-outline" size={32} color="#00FFA3" />
                  <Text style={styles.imagePickerText}>Add Images</Text>
                </>
              )}
            </TouchableOpacity>
            {formData.images.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesContainer}>
                {formData.images.map((img, index) => {
                  const imgUrl = typeof img === 'string' ? img : img.url;
                  return (
                    <View key={index} style={styles.imageContainer}>
                      <Image source={{ uri: imgUrl }} style={styles.image} />
                      <TouchableOpacity
                        style={styles.removeImageButton}
                        onPress={() => removeImage(index)}
                      >
                        <Icon name="close-circle" size={24} color="#FF3B30" />
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </ScrollView>
            )}
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Create Ground</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginBottom: 12,
    overflow: 'hidden',
  },
  pickerLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: 8,
  },
  chipSelected: {
    backgroundColor: '#00FFA3',
  },
  chipText: {
    fontSize: 14,
    color: '#999',
  },
  chipTextSelected: {
    color: '#000',
    fontWeight: '600',
  },
  label: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  dayButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: 8,
    marginBottom: 8,
  },
  dayButtonSelected: {
    backgroundColor: '#00FFA3',
  },
  dayButtonText: {
    fontSize: 14,
    color: '#999',
  },
  dayButtonTextSelected: {
    color: '#000',
    fontWeight: '600',
  },
  facilitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  facilityChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: 8,
    marginBottom: 8,
  },
  facilityChipSelected: {
    backgroundColor: '#00FFA3',
  },
  facilityChipText: {
    fontSize: 12,
    color: '#999',
  },
  facilityChipTextSelected: {
    color: '#000',
    fontWeight: '600',
  },
  imagePickerButton: {
    borderWidth: 2,
    borderColor: '#00FFA3',
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  imagePickerText: {
    marginTop: 8,
    fontSize: 14,
    color: '#00FFA3',
    fontWeight: '600',
  },
  imagesContainer: {
    marginTop: 12,
  },
  imageContainer: {
    marginRight: 12,
    position: 'relative',
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  submitButton: {
    backgroundColor: '#00FFA3',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 16,
  },
  submitButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  subSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  subSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subSectionDescription: {
    fontSize: 12,
    color: '#999',
    marginBottom: 12,
  },
  ruleCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  ruleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ruleText: {
    fontSize: 14,
    color: '#FFFFFF',
    flex: 1,
  },
  addRuleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00FFA3',
    borderStyle: 'dashed',
    marginTop: 8,
  },
  addRuleButtonText: {
    color: '#00FFA3',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  ruleFormContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  picker: {
    color: '#FFFFFF',
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  submitRuleButton: {
    flex: 1,
    backgroundColor: '#00FFA3',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  submitRuleButtonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
  },
  cancelRuleButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  cancelRuleButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  promotionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  promotionCardSelected: {
    borderColor: '#00FFA3',
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
  },
  promotionCardDisabled: {
    opacity: 0.5,
  },
  promotionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  promotionTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  promotionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  promotionDescription: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  promotionLimit: {
    fontSize: 11,
    color: '#00FFA3',
    fontWeight: '500',
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginTop: 8,
    overflow: 'hidden',
  },
  checkboxContainer: {
    marginBottom: 12,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    marginLeft: 8,
  },
  peakHoursContainer: {
    marginTop: 12,
    paddingLeft: 8,
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: 16,
    flex: 1,
  },
  timeInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

