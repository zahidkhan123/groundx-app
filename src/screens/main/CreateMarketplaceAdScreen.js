import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Input from '../../components/Input';
import Dropdown from '../../components/Dropdown';
import { marketplaceService } from '../../services/marketplaceService';
import Toast from 'react-native-toast-message';
import { useAuth } from '../../context/AuthContext';
import { useCredits } from '../../hooks/useCredits';

const CreateMarketplaceAdScreen = ({ navigation, route }) => {
  const { user, isAuthenticated } = useAuth();
  const creditsHookResult = useCredits();
  const adId = route?.params?.adId;
  const isEditMode = !!adId;

  // Safely extract values with defaults - handle case where hook might return undefined
  const adsCredits = creditsHookResult?.adsCredits ?? 0;
  const featuredCredits = creditsHookResult?.featuredCredits ?? 0;
  const freeAdsRemaining = creditsHookResult?.freeAdsRemaining ?? 0;
  const creditsLoading = creditsHookResult?.loading ?? false;
  const refetchCredits =
    creditsHookResult?.refetch ?? (() => Promise.resolve());

  useEffect(() => {
    if (!isAuthenticated) {
      Alert.alert('Login Required', 'Please login or signup to create an ad.', [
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
      ]);
    }
  }, [isAuthenticated, navigation]);

  // Load ad data if editing
  useEffect(() => {
    if (isEditMode && adId) {
      loadAdData();
    }
  }, [adId, isEditMode]);

  const loadAdData = async () => {
    try {
      setLoading(true);
      const response = await marketplaceService.getAdById(adId);
      if (response.success && response.data) {
        const ad = response.data;
        setFormData({
          title: ad.title || '',
          description: ad.description || '',
          price: ad.price?.toString() || '',
          category: ad.category || '',
          condition: ad.condition || '',
          location: ad.location || '',
          contactNumber: ad.contactNumber || user?.phone || '',
          images: ad.images || [],
          isFeatured: ad.isFeatured || false,
        });
      }
    } catch (error) {
      console.error('Error loading ad:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load ad data',
      });
    } finally {
      setLoading(false);
    }
  };

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    condition: '',
    location: '',
    contactNumber: user?.phone || '',
    images: [],
    isFeatured: false,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const conditions = [
    { label: 'New', value: 'New' },
    { label: 'Used', value: 'Used' },
  ];

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoadingCategories(true);
      const response = await marketplaceService.getCategories();
      if (response.success) {
        // Transform backend categories to dropdown format
        const formattedCategories = response.data.map(cat => ({
          label: cat.name,
          value: cat.value,
        }));
        setCategories(formattedCategories);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load categories',
      });
    } finally {
      setLoadingCategories(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length > 100) {
      newErrors.title = 'Title cannot exceed 100 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length > 2000) {
      newErrors.description = 'Description cannot exceed 2000 characters';
    }

    if (!formData.price.trim()) {
      newErrors.price = 'Price is required';
    } else if (isNaN(formData.price) || parseFloat(formData.price) < 0) {
      newErrors.price = 'Please enter a valid price';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (!formData.condition) {
      newErrors.condition = 'Condition is required';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!formData.contactNumber.trim()) {
      newErrors.contactNumber = 'Contact number is required';
    }

    if (formData.images.length === 0) {
      newErrors.images = 'At least one image is required';
    } else if (formData.images.length > 6) {
      newErrors.images = 'Maximum 6 images allowed';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImagePicker = () => {
    // For now, we'll use a placeholder. In production, integrate with image picker library
    Alert.alert(
      'Image Upload',
      'Image picker integration needed. For now, please add image URLs manually.',
      [
        {
          text: 'Add URL',
          onPress: () => {
            Alert.prompt(
              'Image URL',
              'Enter image URL',
              [
                {
                  text: 'Cancel',
                  style: 'cancel',
                },
                {
                  text: 'Add',
                  onPress: url => {
                    if (url && url.trim()) {
                      if (formData.images.length < 6) {
                        setFormData({
                          ...formData,
                          images: [...formData.images, url.trim()],
                        });
                        setErrors({ ...errors, images: '' });
                      } else {
                        Toast.show({
                          type: 'error',
                          text1: 'Error',
                          text2: 'Maximum 6 images allowed',
                        });
                      }
                    }
                  },
                },
              ],
              'plain-text',
            );
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  };

  const removeImage = index => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please fill all required fields correctly',
      });
      return;
    }

    // Check credits before submitting
    const hasFreeAds = freeAdsRemaining > 0;
    const hasAdCredits = adsCredits > 0;
    const needsFeaturedCredit = formData.isFeatured && featuredCredits < 1;

    if (!hasFreeAds && !hasAdCredits) {
      Alert.alert(
        'Insufficient Credits',
        "You've used your free ads. Buy a package to post more ads.",
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Buy Package',
            onPress: () => navigation.navigate('Packages'),
          },
        ],
      );
      return;
    }

    if (needsFeaturedCredit) {
      Alert.alert(
        'Insufficient Featured Credits',
        'You need featured credits to create a featured ad. Buy a package with featured credits.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Buy Package',
            onPress: () => navigation.navigate('Packages'),
          },
        ],
      );
      return;
    }

    setLoading(true);
    try {
      const adData = {
        ...formData,
        price: parseFloat(formData.price),
      };

      const response = isEditMode
        ? await marketplaceService.updateAd(adId, adData)
        : await marketplaceService.createAd(adData);

      if (response.success) {
        // Refresh credits after successful creation (only for new ads)
        if (!isEditMode) {
          await refetchCredits();
        }

        Toast.show({
          type: 'success',
          text1: 'Success',
          text2:
            response.message ||
            (isEditMode
              ? 'Ad updated successfully!'
              : 'Ad created successfully!'),
        });
        navigation.goBack();
      } else {
        // Handle credit-related errors
        if (response.requiresPackage) {
          Alert.alert(
            'Insufficient Credits',
            response.message || 'You need to buy a package to continue.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Buy Package',
                onPress: () => navigation.navigate('Packages'),
              },
            ],
          );
        } else {
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: response.message || 'Failed to create ad',
          });
        }
      }
    } catch (error) {
      console.error('Error creating ad:', error);
      const errorMessage =
        error.response?.data?.message ||
        'Failed to create ad. Please try again.';

      if (error.response?.data?.requiresPackage) {
        Alert.alert('Insufficient Credits', errorMessage, [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Buy Package',
            onPress: () => navigation.navigate('Packages'),
          },
        ]);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: errorMessage,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isEditMode ? 'Edit Ad' : 'Create Ad'}
          </Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Input
            label="Title *"
            placeholder="Enter ad title"
            value={formData.title}
            onChangeText={text => {
              setFormData({ ...formData, title: text });
              setErrors({ ...errors, title: '' });
            }}
            error={errors.title}
            maxLength={100}
          />

          <View style={styles.textAreaContainer}>
            <Text style={styles.label}>Description *</Text>
            <Input
              placeholder="Describe your equipment..."
              value={formData.description}
              onChangeText={text => {
                setFormData({ ...formData, description: text });
                setErrors({ ...errors, description: '' });
              }}
              error={errors.description}
              multiline
              numberOfLines={6}
              style={styles.textArea}
              maxLength={2000}
            />
            <Text style={styles.charCount}>
              {formData.description.length}/2000
            </Text>
          </View>

          <Input
            label="Price (Rs) *"
            placeholder="Enter price"
            value={formData.price}
            onChangeText={text => {
              setFormData({ ...formData, price: text });
              setErrors({ ...errors, price: '' });
            }}
            error={errors.price}
            keyboardType="numeric"
            leftIcon="cash-outline"
          />

          <Dropdown
            label="Category *"
            options={categories}
            value={formData.category}
            onSelect={value => {
              setFormData({ ...formData, category: value });
              setErrors({ ...errors, category: '' });
            }}
            error={errors.category}
            placeholder={
              loadingCategories ? 'Loading categories...' : 'Select category'
            }
          />

          <Dropdown
            label="Condition *"
            options={conditions}
            value={formData.condition}
            onSelect={value => {
              setFormData({ ...formData, condition: value });
              setErrors({ ...errors, condition: '' });
            }}
            error={errors.condition}
            placeholder="Select condition"
          />

          <Input
            label="Location *"
            placeholder="Enter city/location"
            value={formData.location}
            onChangeText={text => {
              setFormData({ ...formData, location: text });
              setErrors({ ...errors, location: '' });
            }}
            error={errors.location}
            leftIcon="location-outline"
          />

          <Input
            label="Contact Number *"
            placeholder="Enter contact number"
            value={formData.contactNumber}
            onChangeText={text => {
              setFormData({ ...formData, contactNumber: text });
              setErrors({ ...errors, contactNumber: '' });
            }}
            error={errors.contactNumber}
            keyboardType="phone-pad"
            leftIcon="call-outline"
          />

          <View style={styles.imagesSection}>
            <Text style={styles.label}>Images * (Max 6)</Text>
            {errors.images && (
              <Text style={styles.errorText}>{errors.images}</Text>
            )}
            <View style={styles.imagesContainer}>
              {formData.images.map((image, index) => (
                <View key={index} style={styles.imageContainer}>
                  <Image source={{ uri: image }} style={styles.imagePreview} />
                  <TouchableOpacity
                    style={styles.removeImageButton}
                    onPress={() => removeImage(index)}
                  >
                    <Ionicons name="close-circle" size={24} color="#FF3B30" />
                  </TouchableOpacity>
                </View>
              ))}
              {formData.images.length < 6 && (
                <TouchableOpacity
                  style={styles.addImageButton}
                  onPress={handleImagePicker}
                >
                  <Ionicons name="add" size={32} color="#00FFA3" />
                  <Text style={styles.addImageText}>Add Image</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View style={styles.featuredSection}>
            <View style={styles.featuredToggleContainer}>
              <View style={styles.featuredToggleContent}>
                <View style={styles.featuredToggleInfo}>
                  <Ionicons name="star" size={20} color="#00FFA3" />
                  <View style={styles.featuredToggleText}>
                    <Text style={styles.featuredToggleTitle}>
                      Mark as Featured
                    </Text>
                    <Text style={styles.featuredToggleDescription}>
                      Your ad will appear in the featured section for 7 days
                    </Text>
                    {!creditsLoading && (
                      <Text
                        style={[
                          styles.creditInfo,
                          featuredCredits === 0 && { color: '#FFA500' },
                        ]}
                      >
                        Featured Credits: {featuredCredits}
                        {featuredCredits === 0 &&
                          ' (Buy package to get featured credits)'}
                      </Text>
                    )}
                  </View>
                </View>
                <Switch
                  value={formData.isFeatured}
                  onValueChange={value =>
                    setFormData({ ...formData, isFeatured: value })
                  }
                  trackColor={{ false: '#333', true: '#00FFA3' }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor="#333"
                  disabled={featuredCredits === 0 && !creditsLoading}
                />
              </View>
            </View>
          </View>

          {/* Credit Info Banner */}
          {!creditsLoading && (
            <View style={styles.creditBanner}>
              <Ionicons name="information-circle" size={20} color="#00FFA3" />
              <Text style={styles.creditBannerText}>
                Free Ads: {freeAdsRemaining} remaining | Ad Credits:{' '}
                {adsCredits}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.submitButton,
              loading && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#0D0D0D" />
            ) : (
              <LinearGradient
                colors={['#00FFA3', '#00CFFF']}
                style={styles.submitGradient}
              >
                <Text style={styles.submitButtonText}>
                  {isEditMode ? 'Update Ad' : 'Post Ad'}
                </Text>
              </LinearGradient>
            )}
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  textAreaContainer: {
    marginBottom: 20,
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    marginTop: 4,
  },
  imagesSection: {
    marginBottom: 24,
  },
  imagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  imageContainer: {
    width: '30%',
    aspectRatio: 1,
    marginRight: '3.33%',
    marginBottom: 12,
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#0D0D0D',
    borderRadius: 12,
  },
  addImageButton: {
    width: '30%',
    aspectRatio: 1,
    marginRight: '3.33%',
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 2,
    borderColor: '#00FFA3',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addImageText: {
    fontSize: 12,
    color: '#00FFA3',
    marginTop: 4,
  },
  featuredSection: {
    marginBottom: 24,
  },
  featuredToggleContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    padding: 16,
  },
  featuredToggleContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featuredToggleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  featuredToggleText: {
    marginLeft: 12,
    flex: 1,
  },
  featuredToggleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  featuredToggleDescription: {
    fontSize: 12,
    color: '#999',
    lineHeight: 16,
  },
  submitButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 2,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitGradient: {
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0D0D0D',
    height: 40,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
    marginTop: 4,
  },
  creditInfo: {
    fontSize: 11,
    color: '#00FFA3',
    marginTop: 4,
  },
  creditBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.3)',
  },
  creditBannerText: {
    color: '#00FFA3',
    fontSize: 12,
    marginLeft: 8,
    flex: 1,
  },
});

export default CreateMarketplaceAdScreen;
