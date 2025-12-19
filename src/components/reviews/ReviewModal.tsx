// path: SportsHub/src/components/reviews/ReviewModal.tsx
import React, { useState, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { reviewsAPI, CreateReviewData, ReviewTag } from '../../api/reviews';
import Toast from 'react-native-toast-message';
import { launchImageLibrary } from 'react-native-image-picker';
import uploadService from '../../services/uploadService';

interface ReviewModalProps {
  visible: boolean;
  onClose: () => void;
  bookingId: string;
  groundName?: string;
  reviewType?: 'user' | 'owner';
  onSuccess?: () => void;
}

const REVIEW_TAGS: { label: string; value: ReviewTag }[] = [
  { label: 'Pitch', value: 'pitch' },
  { label: 'Lighting', value: 'lighting' },
  { label: 'Washrooms', value: 'washrooms' },
  { label: 'Staff', value: 'staff' },
  { label: 'Value', value: 'value' },
];

export const ReviewModal: React.FC<ReviewModalProps> = ({
  visible,
  onClose,
  bookingId,
  groundName,
  reviewType = 'user',
  onSuccess,
}) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [selectedTags, setSelectedTags] = useState<ReviewTag[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Memoize the onChange handler to prevent unnecessary re-renders and crashes
  const handleCommentChange = useCallback((text: string) => {
    try {
      // Limit to maxLength to prevent issues
      if (text.length <= 2000) {
        // Use a safe update that won't crash on special characters or patterns
        setComment(text);
      } else {
        // If exceeding max, keep the previous value
        setComment((prev) => prev);
      }
    } catch (error) {
      // If any error occurs, log it but don't crash
      console.warn('Error updating comment:', error);
      // Keep previous value on error
      setComment((prev) => prev);
    }
  }, []);

  // Memoize character count to avoid recalculation on every render
  const charCount = useMemo(() => comment.length, [comment]);

  const handleTagToggle = (tag: ReviewTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleImagePicker = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 4 - images.length,
        includeBase64: false,
      },
      async (response) => {
        if (response.didCancel || !response.assets) return;

        if (response.errorCode) {
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: response.errorMessage || 'Failed to open image picker',
          });
          return;
        }

        setUploading(true);
        try {
          const uris = response.assets.map((asset) => asset.uri || '').filter(Boolean);
          const uploadResult = await uploadService.uploadImages(uris, 'reviews', response.assets);

          if (uploadResult.success && uploadResult.data) {
            const uploadedUrls = uploadResult.data.map((img: any) => img.url);
            setImages((prev) => [...prev, ...uploadedUrls]);
            Toast.show({
              type: 'success',
              text1: 'Success',
              text2: `Uploaded ${uploadedUrls.length} image(s)`,
            });
          }
        } catch (error: any) {
          Toast.show({
            type: 'error',
            text1: 'Upload Failed',
            text2: error.message || 'Failed to upload images',
          });
        } finally {
          setUploading(false);
        }
      }
    );
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!comment.trim() || comment.length < 10) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Comment must be at least 10 characters',
      });
      return;
    }

    setSubmitting(true);
    try {
      const reviewData: CreateReviewData = {
        bookingId,
        rating,
        comment: comment.trim(),
        tags: selectedTags.length > 0 ? selectedTags : undefined,
        images: images.length > 0 ? images : undefined,
        reviewType: reviewType,
      };

      const response = await reviewsAPI.createReview(reviewData);

      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Review submitted successfully!',
        });
        onSuccess?.();
        handleClose();
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || error.message || 'Failed to submit review',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setRating(5);
    setComment('');
    setSelectedTags([]);
    setImages([]);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {reviewType === 'owner' ? 'Review User' : 'Write a Review'}
            </Text>
            <TouchableOpacity onPress={handleClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          {groundName && reviewType === 'user' && (
            <Text style={styles.groundName}>{groundName}</Text>
          )}
          {reviewType === 'owner' && (
            <Text style={styles.groundName}>Review this booking experience</Text>
          )}

          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            {/* Star Rating */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Rating *</Text>
              <View style={styles.starContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setRating(star)}
                    style={styles.starButton}
                  >
                    <Text style={[styles.star, star <= rating && styles.starFilled]}>
                      ★
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Comment */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Comment *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Share your experience..."
                placeholderTextColor="#666"
                value={comment}
                onChangeText={handleCommentChange}
                multiline
                numberOfLines={5}
                maxLength={2000}
                blurOnSubmit={false}
                textContentType="none"
                autoCorrect={false}
                autoComplete="off"
                spellCheck={false}
                autoCapitalize="sentences"
                returnKeyType="default"
                keyboardType="default"
              />
              <Text style={styles.charCount}>{comment.length}/2000</Text>
            </View>

            {/* Tags */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tags (Optional)</Text>
              <View style={styles.tagsContainer}>
                {REVIEW_TAGS.map((tag) => (
                  <TouchableOpacity
                    key={tag.value}
                    style={[
                      styles.tag,
                      selectedTags.includes(tag.value) && styles.tagSelected,
                    ]}
                    onPress={() => handleTagToggle(tag.value)}
                  >
                    <Text
                      style={[
                        styles.tagText,
                        selectedTags.includes(tag.value) && styles.tagTextSelected,
                      ]}
                    >
                      {tag.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Images */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Photos (Optional, max 4)</Text>
              <View style={styles.imagesContainer}>
                {images.map((uri, index) => (
                  <View key={index} style={styles.imageWrapper}>
                    <Image source={{ uri }} style={styles.image} />
                    <TouchableOpacity
                      style={styles.removeImageButton}
                      onPress={() => removeImage(index)}
                    >
                      <Text style={styles.removeImageText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                {images.length < 4 && (
                  <TouchableOpacity
                    style={styles.addImageButton}
                    onPress={handleImagePicker}
                    disabled={uploading}
                  >
                    {uploading ? (
                      <ActivityIndicator size="small" color="#00ff7f" />
                    ) : (
                      <Text style={styles.addImageText}>+</Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </ScrollView>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={submitting || !comment.trim()}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#000" />
            ) : (
              <Text style={styles.submitButtonText}>Submit Review</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#000',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '90%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  closeButton: {
    fontSize: 28,
    color: '#999',
    fontWeight: '300',
  },
  groundName: {
    fontSize: 16,
    color: '#00ff7f',
    marginBottom: 20,
    fontWeight: '600',
  },
  scrollView: {
    maxHeight: '70%',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  starContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  starButton: {
    padding: 4,
  },
  star: {
    fontSize: 32,
    color: '#333',
  },
  starFilled: {
    color: '#FFD700',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 12,
    color: '#fff',
    fontSize: 16,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'right',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tagSelected: {
    backgroundColor: '#00ff7f',
    borderColor: '#00ff7f',
  },
  tagText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  tagTextSelected: {
    color: '#000',
  },
  imagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  imageWrapper: {
    position: 'relative',
    width: 80,
    height: 80,
    borderRadius: 8,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  removeImageButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeImageText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  addImageButton: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addImageText: {
    fontSize: 32,
    color: '#00ff7f',
    fontWeight: '300',
  },
  submitButton: {
    backgroundColor: '#00ff7f',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
});

