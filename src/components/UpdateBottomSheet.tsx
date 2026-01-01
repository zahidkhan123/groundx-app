import React from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import GradientButton from './GradientButton';

interface UpdateBottomSheetProps {
  visible: boolean;
  onUpdate: () => void;
  onLater: () => void;
  title?: string;
  message?: string;
  updateButtonText?: string;
  laterButtonText?: string;
  isRequired?: boolean; // If true, user cannot dismiss with "Later"
}

export const UpdateBottomSheet: React.FC<UpdateBottomSheetProps> = ({
  visible,
  onUpdate,
  onLater,
  title = 'Update Available',
  message = 'A new version of the app is available. Please update to continue using the app with the latest features and improvements.',
  updateButtonText = 'Update Now',
  laterButtonText = 'Later',
  isRequired = false,
}) => {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={isRequired ? undefined : onLater}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}
      >
        <View style={styles.overlay}>
          <LinearGradient
            colors={['#1a1a2e', '#0d0d3a', '#000000']}
            style={styles.bottomSheet}
          >
            {/* Handle bar */}
            <View style={styles.handleBar} />

            <ScrollView
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
            >
              {/* Icon */}
              <View style={styles.iconContainer}>
                <LinearGradient
                  colors={['#4F9DED', '#00CFFF']}
                  style={styles.iconGradient}
                >
                  <Icon name="cloud-download-outline" size={36} color="#FFFFFF" />
                </LinearGradient>
              </View>

              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.message}>{message}</Text>
              </View>

              {/* Update Button */}
              <GradientButton
                title={updateButtonText}
                onPress={onUpdate}
                colors={['#4F9DED', '#00CFFF']}
                style={styles.updateButton}
                fullWidth={true}
              />

              {/* Later Button - Only show if update is not required */}
              {!isRequired && (
                <TouchableOpacity
                  onPress={onLater}
                  style={styles.laterButton}
                  activeOpacity={0.7}
                >
                  <Text style={styles.laterButtonText}>{laterButtonText}</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          </LinearGradient>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 24,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  iconGradient: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00CFFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 5,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    fontSize: 16,
    color: '#9cabba',
    textAlign: 'center',
    lineHeight: 22,
  },
  updateButton: {
    marginBottom: 12,
  },
  laterButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  laterButtonText: {
    color: '#9cabba',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default UpdateBottomSheet;


