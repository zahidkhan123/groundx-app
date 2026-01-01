// path: Playlio/src/screens/main/EditGroundScreen.tsx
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
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { launchImageLibrary } from 'react-native-image-picker';
import { groundsAPI, CreateGroundData, Ground } from '../../api/grounds';
import uploadService from '../../services/uploadService';
import Toast from 'react-native-toast-message';

const SPORTS = [
  { value: 'cricket', label: 'Cricket' },
  { value: 'football', label: 'Football' },
  { value: 'hockey', label: 'Hockey' },
  { value: 'badminton', label: 'Badminton' },
  { value: 'table_tennis', label: 'Table Tennis' },
  { value: 'volleyball', label: 'Volleyball' },
  { value: 'tennis', label: 'Tennis' },
  { value: 'basketball', label: 'Basketball' },
  { value: 'baseball', label: 'Baseball' },
  { value: 'kabaddi', label: 'Kabaddi' },
  { value: 'squash', label: 'Squash' },
  { value: 'golf', label: 'Golf' },
  { value: 'rugby', label: 'Rugby' },
  { value: 'athletics', label: 'Athletics' },
  { value: 'swimming', label: 'Swimming' },
  { value: 'handball', label: 'Handball' },
  { value: 'chess', label: 'Chess' },
  { value: 'cycling', label: 'Cycling' },
  { value: 'boxing', label: 'Boxing' },
  { value: 'paddling', label: 'Paddling' },
  { value: 'others', label: 'Others' },
];

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

const FACILITIES = [
  'parking',
  'changing_rooms',
  'lights',
  'water',
  'washroom',
  'cafeteria',
  'first_aid',
  'wifi',
  'security',
  'locker_room',
];

interface EditGroundScreenProps {
  navigation: any;
  route: {
    params: {
      groundId: string;
    };
  };
}

export default function EditGroundScreen({ navigation, route }: EditGroundScreenProps) {
  const { groundId } = route.params;
  const [loading, setLoading] = useState(false);
  const [loadingGround, setLoadingGround] = useState(true);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sportType: '',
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
    },
    availability: {
      daysOfWeek: [] as number[],
      startTime: '',
      endTime: '',
    },
    facilities: [] as string[],
    cancellationPolicy: 'moderate' as 'flexible' | 'moderate' | 'strict',
    images: [] as string[],
  });

  useEffect(() => {
    loadGround();
  }, [groundId]);

  const loadGround = async () => {
    try {
      setLoadingGround(true);
      const response = await groundsAPI.getGroundById(groundId);
      if (response.success) {
        const ground: Ground = response.data.ground;
        setFormData({
          name: ground.name || '',
          sportType: ground.sportType || '',
          description: ground.description || '',
          location: {
            address: ground.location.address || '',
            city: ground.location.city || '',
            state: ground.location.state || '',
            country: ground.location.country || 'Pakistan',
            coordinates: {
              latitude: ground.location.coordinates?.latitude?.toString() || '',
              longitude: ground.location.coordinates?.longitude?.toString() || '',
            },
          },
          contact: {
            phone: ground.contact.phone || '',
            email: ground.contact.email || '',
            whatsapp: ground.contact.whatsapp || '',
          },
          pricing: {
            basePrice: ground.pricing.basePrice?.toString() || '',
            currency: ground.pricing.currency || 'PKR',
            peakHours: {
              enabled: !!ground.pricing.peakHours,
              start: ground.pricing.peakHours?.start || '',
              end: ground.pricing.peakHours?.end || '',
              multiplier: ground.pricing.peakHours?.multiplier?.toString() || '1.5',
            },
          },
          availability: {
            daysOfWeek: ground.availability.daysOfWeek || [],
            startTime: ground.availability.startTime || '',
            endTime: ground.availability.endTime || '',
          },
          facilities: ground.facilities || [],
          cancellationPolicy: ground.cancellationPolicy || 'moderate',
          images: ground.images?.map((img) => img.url) || [],
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to load ground',
        });
        navigation.goBack();
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to load ground',
      });
      navigation.goBack();
    } finally {
      setLoadingGround(false);
    }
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
        includeBase64: true, // Enable base64 for more reliable uploads
      },
      async (response) => {
        if (response.assets && response.assets.length > 0) {
          setUploadingImages(true);
          try {
            // Upload images to S3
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
              text2: `Uploading ${uris.length} image(s) to S3`,
            });

            // Upload images - use 'uploads' as default folder
            const uploadResult = await uploadService.uploadImages(uris, 'uploads', response.assets);

            if (uploadResult.success && uploadResult.data && uploadResult.data.length > 0) {
              // Filter and map valid images
              const uploadedImages = uploadResult.data
                .filter((item) => item && item.url && item.key)
                .map((item) => ({
                  url: item.url,
                  key: item.key,
                }));
              
              if (uploadedImages.length > 0) {
                setFormData((prev) => ({
                  ...prev,
                  images: [...prev.images, ...uploadedImages],
                }));
                Toast.show({
                  type: 'success',
                  text1: 'Success',
                  text2: `${uploadedImages.length} image(s) uploaded successfully`,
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
            console.error('Upload error in EditGroundScreen:', error);
            Toast.show({
              type: 'error',
              text1: 'Error',
              text2: error?.message || error?.response?.data?.message || 'Failed to upload images',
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

    if (!formData.location.address || !formData.location.city) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please provide address and city',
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
      const groundData: Partial<CreateGroundData> = {
        name: formData.name,
        sportType: formData.sportType,
        description: formData.description || undefined,
        location: {
          address: formData.location.address,
          city: formData.location.city,
          state: formData.location.state || undefined,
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
          peakHours: formData.pricing.peakHours.enabled &&
                     formData.pricing.peakHours.start &&
                     formData.pricing.peakHours.end
            ? {
                start: formData.pricing.peakHours.start,
                end: formData.pricing.peakHours.end,
                multiplier: parseFloat(formData.pricing.peakHours.multiplier),
              }
            : undefined,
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
      };

      const response = await groundsAPI.updateGround(groundId, groundData);

      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Ground updated successfully!',
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to update ground',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to update ground',
      });
    } finally {
      setLoading(false);
    }
  };

  if (loadingGround) {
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
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Ground</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('PricingManagement', { groundId })}
            style={styles.pricingButton}
          >
            <Icon name="cash-outline" size={20} color="#00FFA3" />
            <Text style={styles.pricingButtonText}>Pricing</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Basic Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          <TextInput
            style={styles.input}
            placeholder="Ground Name *"
            value={formData.name}
            onChangeText={(value) => handleInputChange('name', value)}
          />
          <View style={styles.pickerContainer}>
            <Text style={styles.pickerLabel}>Sport Type *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {SPORTS.map((sport) => (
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
          </View>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Description"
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
            value={formData.location.address}
            onChangeText={(value) => handleInputChange('location.address', value)}
          />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="City *"
              value={formData.location.city}
              onChangeText={(value) => handleInputChange('location.city', value)}
            />
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="State"
              value={formData.location.state}
              onChangeText={(value) => handleInputChange('location.state', value)}
            />
          </View>
          <TextInput
            style={styles.input}
            placeholder="Country"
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
            value={formData.contact.phone}
            onChangeText={(value) => handleInputChange('contact.phone', value)}
            keyboardType="phone-pad"
          />
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={formData.contact.email}
            onChangeText={(value) => handleInputChange('contact.email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="WhatsApp"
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
            value={formData.pricing.basePrice}
            onChangeText={(value) => handleInputChange('pricing.basePrice', value)}
            keyboardType="numeric"
          />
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
              <TextInput
                style={styles.input}
                placeholder="09:00"
                value={formData.availability.startTime}
                onChangeText={(value) => handleInputChange('availability.startTime', value)}
              />
            </View>
            <View style={styles.halfInput}>
              <Text style={styles.label}>End Time *</Text>
              <TextInput
                style={styles.input}
                placeholder="18:00"
                value={formData.availability.endTime}
                onChangeText={(value) => handleInputChange('availability.endTime', value)}
              />
            </View>
          </View>
        </View>

        {/* Facilities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Facilities</Text>
          <View style={styles.facilitiesContainer}>
            {FACILITIES.map((facility) => (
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
        </View>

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
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.submitButtonText}>Update Ground</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    flex: 1,
    textAlign: 'center',
  },
  pricingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 163, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  pricingButtonText: {
    color: '#00FFA3',
    fontSize: 12,
    fontWeight: '600',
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
    marginBottom: 12,
  },
  pickerLabel: {
    fontSize: 14,
    color: '#666',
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
    color: '#999',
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
});
