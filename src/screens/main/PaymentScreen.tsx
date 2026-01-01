import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
  Linking,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { selectPlan, renewPlan, uploadPaymentProof, Plan } from '../../api/plan';
import { launchImageLibrary, ImagePickerResponse } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import api from '../../services/api';
import { getWhatsAppNumber, DEFAULT_WHATSAPP_NUMBER } from '../../config/paymentMethods';
import Icon from 'react-native-vector-icons/Ionicons';
export default function PaymentScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const [loading, setLoading] = useState(false);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [paymentProof, setPaymentProof] = useState<string | null>(null);
  const [whatsappNumber, setWhatsappNumber] = useState<string>(DEFAULT_WHATSAPP_NUMBER);
  const plan = (route.params as any)?.plan as Plan;
  const isRenewal = (route.params as any)?.isRenewal as boolean;
  const transactionId = (route.params as any)?.transactionId as string;
  const existingTransaction = (route.params as any)?.existingTransaction as boolean;

  useEffect(() => {
    const loadWhatsAppNumber = async () => {
      try {
        const whatsapp = await getWhatsAppNumber();
        setWhatsappNumber(whatsapp);
      } catch (error) {
        console.warn('Failed to load WhatsApp number, using default:', error);
      }
    };
    loadWhatsAppNumber();
  }, []);

  const handleSelectPaymentProof = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024,
      },
      async (response: ImagePickerResponse) => {
        if (response.didCancel || response.errorCode) {
          return;
        }

        if (response.assets && response.assets[0]) {
          try {
            setUploadingProof(true);
            const asset = response.assets[0];
            
            if (!asset.uri) {
              Alert.alert('Error', 'No image URI found');
              setUploadingProof(false);
              return;
            }

            // Upload image using api instance directly (more reliable, matches VerificationScreen pattern)
            const fileName = asset.fileName || asset.uri.split('/').pop() || 'payment-proof.jpg';
            const contentType = asset.type || 'image/jpeg';
            
            // Create FormData for multer upload
            const formData = new FormData();
            formData.append('file', {
              uri: asset.uri,
              type: contentType,
              name: fileName,
            });
            formData.append('folder', 'proofs');

            // Upload using multer endpoint
            const uploadResponse = await api.post('/upload/file', formData);
            
            if (uploadResponse.status >= 200 && uploadResponse.status < 300 && uploadResponse.data?.success) {
              const uploadedUrl = uploadResponse.data.data.url;
              setPaymentProof(uploadedUrl);
              
              // If transaction exists, upload proof immediately
              if (transactionId) {
                try {
                  await uploadPaymentProof(transactionId, uploadedUrl);
                  Alert.alert(
                    'Success',
                    'Payment proof uploaded successfully. Waiting for admin approval.',
                    [
                      {
                        text: 'OK',
                        onPress: () => navigation.goBack(),
                      },
                    ]
                  );
                } catch (error: any) {
                  Alert.alert('Error', error.message || 'Failed to upload payment proof');
                }
              }
            } else {
              throw new Error(uploadResponse.data?.message || 'Upload failed');
            }
          } catch (error: any) {
            console.error('Payment proof upload error:', error);
            Alert.alert(
              'Upload Error', 
              error?.response?.data?.message || error?.message || 'Failed to upload image. Please try again.'
            );
          } finally {
            setUploadingProof(false);
          }
        }
      }
    );
  };

  const handlePayment = async () => {
    // Check if payment proof is required
    if (!paymentProof && plan && plan.monthlyFee > 0) {
      Alert.alert(
        'Payment Proof Required',
        'Please upload payment proof (screenshot of bank transfer, mobile wallet payment, etc.) to complete your plan upgrade.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Upload Proof',
            onPress: handleSelectPaymentProof,
          },
        ]
      );
      return;
    }

    try {
      setLoading(true);
      
      if (isRenewal) {
        // Handle renewal
        await renewPlan();
        Alert.alert('Success', 'Plan renewed successfully', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      } else if (transactionId && paymentProof) {
        // Upload payment proof for existing transaction
        await uploadPaymentProof(transactionId, paymentProof);
        Alert.alert(
          'Success',
          'Payment proof uploaded successfully. Waiting for admin approval.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('PlanOverview' as never),
            },
          ]
        );
      } else if (plan && plan.monthlyFee === 0) {
        // FREE plan - activate immediately
        await selectPlan(plan.planType as 'BASIC' | 'MEDIUM' | 'ADVANCED');
        Alert.alert('Success', 'Plan activated successfully', [
          {
            text: 'OK',
            onPress: () => navigation.navigate('PlanOverview' as never),
          },
        ]);
      } else {
        // Paid plan - create transaction with payment proof
        const response = await selectPlan(
          plan.planType as 'BASIC' | 'MEDIUM' | 'ADVANCED',
          'manual',
          paymentProof || undefined
        );
        
        if (response.data?.requiresPayment && !response.data?.needsPaymentProof) {
          Alert.alert(
            'Success',
            'Payment proof uploaded successfully. Waiting for admin approval.',
            [
              {
                text: 'OK',
                onPress: () => navigation.navigate('PlanOverview' as never),
              },
            ]
          );
        } else {
          Alert.alert(
            'Payment Required',
            'Please upload payment proof to complete your plan upgrade.',
            [
              {
                text: 'OK',
                onPress: handleSelectPaymentProof,
              },
            ]
          );
        }
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to process payment');
    } finally {
      setLoading(false);
    }
  };

  if (!plan && !isRenewal) {
    return (
      <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Plan information not found</Text>
            <TouchableOpacity 
              onPress={() => navigation.goBack()} 
              style={[styles.button, { marginTop: 20, maxWidth: 200 }]}
            >
              <Text style={styles.buttonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const nextBillingDate = isRenewal
    ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isRenewal ? 'Renew Plan' : 'Plan Payment'}
          </Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Plan Summary Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Plan Details</Text>
            {!isRenewal && (
              <>
                <View style={styles.infoRow}>
                  <Icon name="business" size={20} color="#00FFA3" style={styles.icon} />
                  <Text style={styles.infoValue}>{plan.planType}</Text>
                </View>
                <View style={[styles.infoRow, styles.infoRowSpacing]}>
                  <Icon name="cash" size={20} color="#00FFA3" style={styles.icon} />
                  <Text style={styles.infoValue}>
                    PKR {plan.monthlyFee.toLocaleString()}/month
                  </Text>
                </View>
                <View style={[styles.infoRow, styles.infoRowSpacing]}>
                  <Icon name="trending-down" size={20} color="#00FFA3" style={styles.icon} />
                  <Text style={styles.infoValue}>{plan.commissionRate}% Commission</Text>
                </View>
              </>
            )}

            {isRenewal && (
              <View style={styles.infoRow}>
                <Icon name="refresh" size={20} color="#00FFA3" style={styles.icon} />
                <Text style={styles.infoValue}>
                  PKR {plan?.monthlyFee.toLocaleString() || 'N/A'}
                </Text>
              </View>
            )}

            <View style={[styles.infoRow, styles.infoRowSpacing]}>
              <Icon name="calendar" size={20} color="#00FFA3" style={styles.icon} />
              <Text style={styles.infoValue}>
                Next Billing: {nextBillingDate.toLocaleDateString()}
              </Text>
            </View>
          </View>

          {/* Pricing Breakdown */}
          {plan && plan.monthlyFee > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Pricing</Text>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Monthly Fee:</Text>
                <Text style={styles.priceValue}>
                  PKR {plan.monthlyFee.toLocaleString()}
                </Text>
              </View>
              <View style={[styles.priceRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Total:</Text>
                <Text style={styles.totalValue}>
                  PKR {plan.monthlyFee.toLocaleString()}
                </Text>
              </View>
            </View>
          )}

          {/* WhatsApp Button for Bank Account Details */}
          {plan && plan.monthlyFee > 0 && (
            <View style={styles.section}>
              <TouchableOpacity
                style={styles.whatsappButton}
                onPress={() => {
                  const phoneNumber = whatsappNumber.replace(/[^0-9]/g, '');
                  Linking.openURL(`whatsapp://send?phone=${phoneNumber}&text=Please provide bank account details for payment`);
                }}
              >
                <Icon name="logo-whatsapp" size={24} color="#25D366" style={styles.whatsappIcon} />
                <View style={styles.whatsappButtonContent}>
                  <Text style={styles.whatsappButtonTitle}>Get Bank Account Details</Text>
                  <Text style={styles.whatsappButtonText}>
                    Contact via WhatsApp
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          )}

          {/* Payment Proof Upload Section */}
          {plan && plan.monthlyFee > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Payment Proof</Text>
              <Text style={[styles.infoText, { marginBottom: 8 }]}>
                Please upload a screenshot or photo of your payment transaction
              </Text>
              <TouchableOpacity
                style={[styles.imagePickerButton, uploadingProof && styles.imagePickerButtonDisabled]}
                onPress={handleSelectPaymentProof}
                disabled={uploadingProof}
              >
                {paymentProof ? (
                  <View style={{ position: 'relative' }}>
                    <Image source={{ uri: paymentProof }} style={styles.proofImage} />
                    {uploadingProof && (
                      <View style={styles.uploadOverlay}>
                        <ActivityIndicator size="large" color="#00FFA3" />
                        <Text style={styles.uploadText}>Uploading...</Text>
                      </View>
                    )}
                    {!uploadingProof && (
                      <View style={[styles.uploadOverlay, styles.uploadSuccess]}>
                        <Icon name="checkmark-circle" size={32} color="#00FFA3" />
                        <Text style={styles.uploadText}>Uploaded</Text>
                      </View>
                    )}
                  </View>
                ) : (
                  <View style={styles.imagePickerPlaceholder}>
                    <Icon name="camera-outline" size={48} color="#666" />
                    <Text style={styles.imagePickerText}>Tap to select payment proof image</Text>
                  </View>
                )}
              </TouchableOpacity>
              {uploadingProof && (
                <Text style={[styles.infoText, { marginTop: 8, color: '#00FFA3' }]}>
                  Uploading payment proof...
                </Text>
              )}
              {paymentProof && !uploadingProof && (
                <Text style={[styles.infoText, { marginTop: 8, color: '#00FFA3' }]}>
                  ✓ Payment proof uploaded successfully
                </Text>
              )}
              {!paymentProof && !uploadingProof && (
                <Text style={[styles.infoText, { marginTop: 8 }]}>
                  Your plan will be activated after admin approval.
                </Text>
              )}
            </View>
          )}

          {/* Existing Transaction Warning */}
          {existingTransaction && (
            <View style={[styles.section, styles.warningBox]}>
              <Icon name="warning-outline" size={20} color="#FFA500" style={styles.icon} />
              <Text style={styles.warningText}>
                You already have a pending transaction for this plan. Upload payment proof to complete your upgrade.
              </Text>
            </View>
          )}

          {/* Submit Button */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.button,
                (!paymentProof && plan && plan.monthlyFee > 0) && styles.buttonDisabled,
                loading && styles.buttonDisabled,
              ]}
              onPress={handlePayment}
              disabled={loading || (!paymentProof && plan && plan.monthlyFee > 0)}
            >
              {loading ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text style={styles.buttonText}>
                  {plan && plan.monthlyFee === 0
                    ? 'Activate Free Plan'
                    : paymentProof
                    ? 'Submit Payment Proof'
                    : 'Upload Payment Proof'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0,
  },
  infoRowSpacing: {
    marginTop: 12,
  },
  icon: {
    marginRight: 12,
  },
  infoValue: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    flex: 1,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 16,
    color: '#999',
  },
  priceValue: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  totalRow: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: 'rgba(255, 255, 255, 0.3)',
  },
  totalLabel: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00FFA3',
    backgroundColor: 'rgba(0, 255, 163, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  whatsappButton: {
    backgroundColor: 'rgba(37, 211, 102, 0.15)',
    borderWidth: 2,
    borderColor: '#25D366',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  whatsappIcon: {
    marginRight: 12,
  },
  whatsappButtonContent: {
    flex: 1,
  },
  whatsappButtonTitle: {
    color: '#25D366',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  whatsappButtonText: {
    color: '#25D366',
    fontSize: 14,
    fontWeight: '500',
  },
  imagePickerButton: {
    marginTop: 8,
  },
  imagePickerButtonDisabled: {
    opacity: 0.6,
  },
  imagePickerPlaceholder: {
    height: 200,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#666',
    borderStyle: 'dashed',
  },
  imagePickerText: {
    marginTop: 8,
    fontSize: 14,
    color: '#999',
  },
  proofImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  uploadOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadSuccess: {
    backgroundColor: 'rgba(0, 255, 163, 0.2)',
  },
  uploadText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#999',
    lineHeight: 20,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255, 165, 0, 0.1)',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 165, 0, 0.3)',
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#FFA500',
    lineHeight: 20,
    marginLeft: 8,
  },
  footer: {
    marginTop: 8,
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#00FFA3',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 20,
  },
  backButtonText: {
    color: '#00FFA3',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

