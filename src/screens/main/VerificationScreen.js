import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { VerifiedBadge } from '../../components/VerifiedBadge';
import verificationService from '../../services/verificationService';
import { launchImageLibrary } from 'react-native-image-picker';
import { useAuth } from '../../context/AuthContext';

const SPORTS_CATEGORIES = [
  'Cricket',
  'Football',
  'Hockey',
  'Badminton',
  'Table Tennis',
  'Volleyball',
  'Tennis',
  'Basketball',
  'Baseball',
  'Kabaddi',
  'Squash',
  'Golf',
  'Rugby',
  'Athletics',
  'Swimming',
  'Handball',
  'Chess',
  'Cycling',
  'Boxing',
];

export const VerificationScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    city: user?.city || '',
    sportsCategory: '',
    bio: '',
    idDocumentUrl: '',
  });
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [idDocumentFile, setIdDocumentFile] = useState(null);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      const result = await verificationService.getStatus();
      if (result.success && result.data) {
        setStatus(result.data);
        if (result.data.isVerified) {
          Alert.alert('Already Verified', 'You are already verified!', [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
        }
      }
    } catch (error) {
      console.error('Error loading status:', error);
    }
  };

  const handlePickDocument = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 1,
        includeBase64: false,
      },
      async (response) => {
        if (response.didCancel) {
          return;
        }

        if (response.errorCode) {
          Alert.alert('Error', response.errorMessage || 'Failed to pick image');
          return;
        }

        if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          await uploadDocument({
            uri: asset.uri,
            type: asset.type || 'image/jpeg',
            fileName: asset.fileName || asset.uri.split('/').pop() || 'document.jpg',
          });
        }
      }
    );
  };

  const uploadDocument = async (asset) => {
    setUploading(true);
    setIdDocumentFile(asset);

    try {
      // Use multer-based upload (more reliable)
      const fileName = asset.fileName || asset.uri.split('/').pop() || 'document.jpg';
      const contentType = asset.type || 'image/jpeg';
      
      // Create FormData for multer upload
      const formData = new FormData();
      formData.append('file', {
        uri: asset.uri,
        type: contentType,
        name: fileName,
      });
      formData.append('folder', 'verification');

      // Upload using multer endpoint
      const { api } = require('../../services/api');
      const response = await api.post('/upload/file', formData);

      if (response.status >= 200 && response.status < 300 && response.data?.success) {
        const { url, key } = response.data.data;
        
        setFormData((prev) => ({
          ...prev,
          idDocumentUrl: url,
        }));

        Alert.alert('Success', 'Document uploaded successfully');
      } else {
        throw new Error(response.data?.message || 'Failed to upload file');
      }
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('Error', error?.response?.data?.message || error?.message || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (
      !formData.fullName ||
      !formData.city ||
      !formData.sportsCategory ||
      !formData.bio ||
      !formData.idDocumentUrl
    ) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setSubmitting(true);

    try {
      const result = await verificationService.submitRequest(formData);
      if (result.success) {
        Alert.alert(
          'Success',
          'Verification request submitted successfully!',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert('Error', result.message || 'Failed to submit request');
      }
    } catch (error) {
      console.error('Submit error:', error);
      Alert.alert('Error', 'Failed to submit verification request');
    } finally {
      setSubmitting(false);
    }
  };

  const benefits = [
    {
      icon: 'flash',
      title: 'Faster Selling',
      description: 'Get your listings noticed faster',
    },
    {
      icon: 'trending-up',
      title: 'Higher Visibility',
      description: 'Stand out in search results',
    },
    {
      icon: 'people',
      title: 'More Bookings',
      description: 'Increase trust and opportunities',
    },
    {
      icon: 'shield-checkmark',
      title: 'Trust Boost',
      description: 'Build credibility with verified status',
    },
  ];

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Get Verified</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Verified Profile Preview */}
        <View style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <Ionicons name="checkmark-circle" size={20} color="#00FFFF" />
            <Text style={styles.previewTitle}>Verified Profile Preview</Text>
          </View>
          <View style={styles.previewContent}>
            <View style={styles.previewProfile}>
              <LinearGradient
                colors={['#00FFFF', '#39FF14']}
                style={styles.previewAvatar}
              >
                <Text style={styles.previewAvatarText}>JD</Text>
              </LinearGradient>
              <View style={styles.previewInfo}>
                <View style={styles.previewNameRow}>
                  <Text style={styles.previewName}>John Doe</Text>
                  <VerifiedBadge size="md" />
                </View>
                <Text style={styles.previewRole}>Cricket Player</Text>
                <Text style={styles.previewLocation}>Lahore, Pakistan</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Benefits */}
        <View style={styles.benefitsCard}>
          <Text style={styles.benefitsTitle}>Benefits of Verification</Text>
          {benefits.map((benefit, index) => (
            <View key={index} style={styles.benefitItem}>
              <View style={styles.benefitIcon}>
                <Ionicons name={benefit.icon} size={20} color="#00FFFF" />
              </View>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>{benefit.title}</Text>
                <Text style={styles.benefitDescription}>
                  {benefit.description}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Form */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Verification Request</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput
              style={styles.input}
              value={formData.fullName}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, fullName: text }))
              }
              placeholder="Enter your full name"
              placeholderTextColor="#666"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>City *</Text>
            <TextInput
              style={styles.input}
              value={formData.city}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, city: text }))
              }
              placeholder="Enter your city"
              placeholderTextColor="#666"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Sports Category *</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoryScroll}
            >
              {SPORTS_CATEGORIES.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryChip,
                    formData.sportsCategory === category &&
                      styles.categoryChipSelected,
                  ]}
                  onPress={() =>
                    setFormData((prev) => ({
                      ...prev,
                      sportsCategory: category,
                    }))
                  }
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      formData.sportsCategory === category &&
                        styles.categoryChipTextSelected,
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Brief Bio/Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.bio}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, bio: text }))
              }
              placeholder="Tell us about yourself..."
              placeholderTextColor="#666"
              multiline
              numberOfLines={4}
              maxLength={500}
            />
            <Text style={styles.charCount}>
              {formData.bio.length}/500 characters
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Upload CNIC or ID Document *</Text>
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={handlePickDocument}
              disabled={uploading}
            >
              {uploading ? (
                <ActivityIndicator color="#00FFFF" />
              ) : idDocumentFile ? (
                <View style={styles.uploadedContainer}>
                  <Image
                    source={{ uri: idDocumentFile.uri }}
                    style={styles.uploadedImage}
                  />
                  <Text style={styles.uploadedText}>Document uploaded</Text>
                </View>
              ) : (
                <>
                  <Ionicons name="cloud-upload-outline" size={32} color="#00FFFF" />
                  <Text style={styles.uploadText}>Tap to upload</Text>
                  <Text style={styles.uploadHint}>
                    PNG, JPG, PDF up to 5MB
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={submitting || uploading}
          >
            <LinearGradient
              colors={['#00FFFF', '#00FFFF']}
              style={styles.submitButtonGradient}
            >
              {submitting ? (
                <ActivityIndicator color="#000000" />
              ) : (
                <Text style={styles.submitButtonText}>
                  Submit Verification Request
                </Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  placeholder: {
    width: 32,
  },
  previewCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  previewTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  previewContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    padding: 12,
  },
  previewProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  previewAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewAvatarText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '700',
  },
  previewInfo: {
    flex: 1,
  },
  previewNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  previewName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  previewRole: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginTop: 2,
  },
  previewLocation: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    marginTop: 2,
  },
  benefitsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  benefitsTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  benefitIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  benefitContent: {
    flex: 1,
  },
  benefitTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  benefitDescription: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
  },
  formCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  formTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 14,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
  categoryScroll: {
    marginTop: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: 8,
  },
  categoryChipSelected: {
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
    borderColor: '#00FFFF',
  },
  categoryChipText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
  },
  categoryChipTextSelected: {
    color: '#00FFFF',
    fontWeight: '600',
  },
  uploadButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 2,
    borderColor: 'rgba(0, 255, 255, 0.3)',
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
  },
  uploadedContainer: {
    alignItems: 'center',
    gap: 8,
  },
  uploadedImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  uploadedText: {
    color: '#00FFFF',
    fontSize: 12,
  },
  uploadText: {
    color: '#00FFFF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  uploadHint: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    marginTop: 4,
  },
  submitButton: {
    borderRadius: 8,
    overflow: 'hidden',
    marginTop: 8,
  },
  submitButtonGradient: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  },
});

