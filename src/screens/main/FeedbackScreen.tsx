import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Switch,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../../context/AuthContext';
import Toast from 'react-native-toast-message';
import { EmojiRating } from '../../components/feedback/EmojiRating';
import { SelectableChip } from '../../components/feedback/SelectableChip';
import { feedbackAPI, getPlatform, getAppVersion, FeedbackData } from '../../api/feedback';

const NEGATIVE_TAGS = [
  'App is slow',
  'Booking issues',
  'Payment problem',
  'Incorrect ground info',
  'UI confusing',
  'Notifications issue',
  'Other',
];

const POSITIVE_TAGS = [
  'Easy to use',
  'Fast booking',
  'Good grounds',
  'Clean design',
  'Smooth payment',
  'Helpful support',
];

export default function FeedbackScreen({ navigation }: any) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<any[]>([]); // Use any[] for compatibility with Array functions
  const [message, setMessage] = useState('');
  const [hasFeatureRequest, setHasFeatureRequest] = useState(false);
  const [featureRequest, setFeatureRequest] = useState('');
  const [allowContact, setAllowContact] = useState(false);
  const [appVersion, setAppVersion] = useState('1.0.0');

  useEffect(() => {
    // Get app version
    getAppVersion().then(setAppVersion);
  }, []);

  // Use Array.prototype.indexOf to check membership instead of .includes
  const toggleTag = (tag: string) => {
    if (Array.isArray(selectedTags) && selectedTags.indexOf(tag) !== -1) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async () => {
    if (!rating) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please select a rating',
      });
      return;
    }

    try {
      setLoading(true);

      const feedbackData: FeedbackData = {
        rating,
        tags: selectedTags,
        message: message.trim() || undefined,
        featureRequest: hasFeatureRequest && featureRequest.trim() ? featureRequest.trim() : undefined,
        allowContact,
        platform: getPlatform(),
        appVersion,
      };

      const response = await feedbackAPI.submitFeedback(feedbackData);

      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Thank you!',
          text2: 'Your feedback has been submitted',
        });

        // Reset form
        setRating(null);
        setSelectedTags([]);
        setMessage('');
        setHasFeatureRequest(false);
        setFeatureRequest('');
        setAllowContact(false);

        // Navigate back after delay
        setTimeout(() => {
          navigation.goBack();
        }, 1500);
      }
    } catch (error: any) {
      console.error('Error submitting feedback:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || 'Failed to submit feedback',
      });
    } finally {
      setLoading(false);
    }
  };

  const tags = rating && rating <= 3 ? NEGATIVE_TAGS : POSITIVE_TAGS;

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Feedback</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Step 1: Emoji Rating */}
          <View style={styles.section}>
            {/* <Text style={styles.sectionTitle}>How would you rate your experience? *</Text> */}
            <EmojiRating
              selectedRating={rating}
              onSelect={setRating}
            />
          </View>

          {/* Step 2: Reason Tags (conditional) */}
          {rating && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {rating <= 3 ? 'What went wrong?' : 'What did you like?'}
              </Text>
              <Text style={styles.sectionSubtitle}>(Select all that apply)</Text>
              <View style={styles.chipsContainer}>
                {tags.map((tag) => (
                  <SelectableChip
                    key={tag}
                    label={tag}
                    selected={Array.isArray(selectedTags) ? selectedTags.indexOf(tag) !== -1 : false}
                    onPress={() => toggleTag(tag)}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Step 3: Optional Text Input */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tell us more (optional)</Text>
            <TextInput
              style={styles.textArea}
              value={message}
              onChangeText={setMessage}
              placeholder="Share your thoughts..."
              placeholderTextColor="#666"
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              maxLength={250}
            />
            <Text style={styles.charCount}>{message.length}/250</Text>
          </View>

          {/* Step 4: Feature Request Toggle */}
          <View style={styles.section}>
            <View style={styles.switchRow}>
              <View style={styles.switchLabelContainer}>
                <Text style={styles.switchLabel}>I have a feature suggestion</Text>
              </View>
              <Switch
                value={hasFeatureRequest}
                onValueChange={setHasFeatureRequest}
                trackColor={{ false: '#666', true: '#00FFA3' }}
                thumbColor="#FFFFFF"
              />
            </View>
            {hasFeatureRequest && (
              <TextInput
                style={[styles.textArea, styles.featureInput]}
                value={featureRequest}
                onChangeText={setFeatureRequest}
                placeholder="What would you like us to add?"
                placeholderTextColor="#666"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            )}
          </View>

          {/* Step 5: Contact Permission */}
          <View style={styles.section}>
            <View style={styles.switchRow}>
              <View style={styles.switchLabelContainer}>
                <Text style={styles.switchLabel}>
                  You may contact me about this feedback
                </Text>
                <Text style={styles.switchHint}>
                  We'll only reach out if we need clarification
                </Text>
              </View>
              <Switch
                value={allowContact}
                onValueChange={setAllowContact}
                trackColor={{ false: '#666', true: '#00FFA3' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              (!rating || loading) && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!rating || loading}
          >
            {loading ? (
              <ActivityIndicator color="#0D0D0D" size="small" />
            ) : (
              <Text style={styles.submitButtonText}>Submit Feedback</Text>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#999',
    marginBottom: 16,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  textArea: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    minHeight: 120,
    marginTop: 12,
  },
  charCount: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    marginTop: 4,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  switchLabelContainer: {
    flex: 1,
    marginRight: 16,
  },
  switchLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  switchHint: {
    fontSize: 12,
    color: '#666',
  },
  featureInput: {
    marginTop: 12,
    minHeight: 100,
  },
  submitButton: {
    backgroundColor: '#00FFA3',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#0D0D0D',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
