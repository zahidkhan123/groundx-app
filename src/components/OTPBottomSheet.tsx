import React from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import GradientButton from './GradientButton';
import { OTPInput } from './OTPInput';
import { OTPTimer } from './OTPTimer';
import { useOTPVerification } from '../hooks/useOTPVerification';
import { useAuth } from '../context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface OTPBottomSheetProps {
  visible: boolean;
  email: string;
  onVerificationSuccess?: () => void;
  onLogout?: () => void;
}

export const OTPBottomSheet: React.FC<OTPBottomSheetProps> = ({
  visible,
  email,
  onVerificationSuccess,
  onLogout,
}) => {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const {
    otp,
    loading,
    resendLoading,
    error,
    isOTPComplete,
    handleOTPChange,
    verifyOTP,
    resendOTP,
  } = useOTPVerification({
    email,
    onVerificationSuccess: async () => {
      // After verification, check if profile is completed
      // If not, navigate to role selection
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        if (!parsedUser.isProfileCompleted) {
          // Navigate to role selection
          navigation.navigate('RoleSelection' as never, { userId: parsedUser._id } as never);
        } else {
          // Profile already completed, just call the success callback
          onVerificationSuccess?.();
        }
      } else {
        onVerificationSuccess?.();
      }
    },
  });

  const [timerExpired, setTimerExpired] = React.useState(false);

  const handleResend = async () => {
    if (timerExpired) {
      setTimerExpired(false);
      await resendOTP();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => {}} // Prevent dismissal
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}
      >
        <View style={styles.overlay}>
          {/* <SafeAreaView edges={['bottom']} style={styles.safeArea}> */}
            <LinearGradient
              colors={['#1a1a2e', '#0d0d3a', '#000000']}
              style={styles.bottomSheet}
            >
              {/* Handle bar */}
              <View style={styles.handleBar} />

              <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {/* Header */}
                <View style={styles.header}>
                  <Text style={styles.title}>Verify Your Email</Text>
                  <Text style={styles.subtitle}>
                    We've sent a 6-digit code to your email
                  </Text>
                  {email && (
                    <Text style={styles.emailText}>{email}</Text>
                  )}
                </View>

                {/* OTP Input */}
                <OTPInput
                  value={otp}
                  onChange={handleOTPChange}
                  error={!!error}
                  autoFocus={true}
                />

                {/* Error Message */}
                {error && (
                  <Text style={styles.errorText}>{error}</Text>
                )}

                {/* Timer */}
                {!timerExpired && (
                  <OTPTimer
                    initialSeconds={300}
                    onExpire={() => setTimerExpired(true)}
                  />
                )}

                {/* Verify Button */}
                <GradientButton
                  title={loading ? 'Verifying...' : 'Verify OTP'}
                  onPress={verifyOTP}
                  disabled={!isOTPComplete || loading}
                  colors={
                    isOTPComplete && !loading
                      ? ['#4F9DED', '#00CFFF']
                      : ['#3b4754', '#2a2d34']
                  }
                  style={styles.verifyButton}
                />

                {/* Resend Code */}
                <View style={styles.resendContainer}>
                  <Text style={styles.resendText}>
                    Didn't receive the code?{' '}
                  </Text>
                  <TouchableOpacity
                    onPress={handleResend}
                    disabled={!timerExpired || resendLoading}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.resendLink,
                        (!timerExpired || resendLoading) &&
                          styles.resendLinkDisabled,
                      ]}
                    >
                      {resendLoading ? 'Sending...' : 'Resend Code'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Change Email / Logout */}
                <TouchableOpacity
                  onPress={onLogout}
                  style={styles.changeEmailButton}
                  activeOpacity={0.7}
                >
                  <Icon name="log-out-outline" size={18} color="#9cabba" />
                  <Text style={styles.changeEmailText}>Change Email</Text>
                </TouchableOpacity>
              </ScrollView>
            </LinearGradient>
          {/* </SafeAreaView> */}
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
  safeArea: {
    flex: 0,
  },
  bottomSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    // Removed paddingBottom to eliminate extra bottom space
    // paddingBottom: 20,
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
    paddingBottom: 0, // Remove extra bottom space in scroll content
  },
  header: {
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#9cabba',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 4,
  },
  emailText: {
    fontSize: 14,
    color: '#00CFFF',
    fontWeight: '600',
    marginTop: 4,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
    textAlign: 'center',
    marginTop: -16,
    marginBottom: 8,
  },
  verifyButton: {
    width: '100%',
    marginTop: 8,
    marginBottom: 16,
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  resendText: {
    color: '#9cabba',
    fontSize: 14,
  },
  resendLink: {
    color: '#00CFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  resendLinkDisabled: {
    color: '#666',
  },
  changeEmailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  changeEmailText: {
    color: '#9cabba',
    fontSize: 14,
    fontWeight: '500',
  },
});

