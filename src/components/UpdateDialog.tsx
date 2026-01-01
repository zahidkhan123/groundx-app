import React from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import GradientButton from './GradientButton';

interface UpdateDialogProps {
  visible: boolean;
  onUpdate: () => void;
  onLater: () => void;
  title?: string;
  message?: string;
  updateButtonText?: string;
  laterButtonText?: string;
  isRequired?: boolean; // If true, user cannot dismiss with "Later"
}

export const UpdateDialog: React.FC<UpdateDialogProps> = ({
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
      animationType="fade"
      transparent={true}
      onRequestClose={isRequired ? undefined : onLater}
    >
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.container}>
            <LinearGradient
              colors={['#1a1a2e', '#0d0d3a', '#000000']}
              style={styles.dialog}
            >
              {/* Icon */}
              <View style={styles.iconContainer}>
                <LinearGradient
                  colors={['#4F9DED', '#00CFFF']}
                  style={styles.iconGradient}
                >
                  <Icon name="cloud-download-outline" size={40} color="#FFFFFF" />
                </LinearGradient>
              </View>

              {/* Content */}
              <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
              >
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.message}>{message}</Text>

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
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  container: {
    width: '90%',
    maxWidth: 400,
    borderRadius: 24,
    overflow: 'hidden',
  },
  dialog: {
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  iconGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00CFFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 5,
  },
  content: {
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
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
    marginBottom: 24,
  },
  updateButton: {
    marginBottom: 12,
  },
  laterButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  laterButtonText: {
    color: '#9cabba',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default UpdateDialog;


