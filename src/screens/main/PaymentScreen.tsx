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
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { selectPlan, renewPlan, uploadPaymentProof, Plan } from '../../api/plan';
import { launchImageLibrary, ImagePickerResponse } from 'react-native-image-picker';
import { uploadFile } from '../../services/uploadService';

export default function PaymentScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const [loading, setLoading] = useState(false);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [paymentProof, setPaymentProof] = useState<string | null>(null);
  const plan = (route.params as any)?.plan as Plan;
  const isRenewal = (route.params as any)?.isRenewal as boolean;
  const transactionId = (route.params as any)?.transactionId as string;
  const existingTransaction = (route.params as any)?.existingTransaction as boolean;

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
            
            // Upload image to server
            const formData = new FormData();
            formData.append('file', {
              uri: asset.uri,
              type: asset.type || 'image/jpeg',
              name: asset.fileName || 'payment-proof.jpg',
            } as any);

            const uploadResponse = await uploadFile(asset.uri || '', 'payments', asset);
            
            if (uploadResponse?.data?.url) {
              setPaymentProof(uploadResponse.data.url);
              
              // If transaction exists, upload proof immediately
              if (transactionId) {
                try {
                  await uploadPaymentProof(transactionId, uploadResponse.url);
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
            }
          } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to upload image');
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
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Plan information not found</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const nextBillingDate = isRenewal
    ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>
          {isRenewal ? 'Renew Plan' : 'Plan Summary'}
        </Text>

        {!isRenewal && (
          <>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Plan</Text>
              <Text style={styles.summaryValue}>{plan.planType}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Monthly Fee</Text>
              <Text style={styles.summaryValue}>
                PKR {plan.monthlyFee.toLocaleString()}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Commission Rate</Text>
              <Text style={styles.summaryValue}>{plan.commissionRate}%</Text>
            </View>
          </>
        )}

        {isRenewal && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Renewal Amount</Text>
            <Text style={styles.summaryValue}>
              PKR {plan?.monthlyFee.toLocaleString() || 'N/A'}
            </Text>
          </View>
        )}

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Next Billing Date</Text>
          <Text style={styles.summaryValue}>
            {nextBillingDate.toLocaleDateString()}
          </Text>
        </View>
      </View>

      {plan && plan.monthlyFee > 0 && (
        <View style={styles.paymentCard}>
          <Text style={styles.paymentTitle}>Payment Instructions</Text>
          <Text style={styles.paymentNote}>
            Please transfer PKR {plan.monthlyFee.toLocaleString()} to:
          </Text>
          <Text style={styles.paymentDetails}>
            Bank: [Your Bank Name]{'\n'}
            Account: [Account Number]{'\n'}
            Or via JazzCash/EasyPaisa: [Mobile Number]
          </Text>
          
          <View style={styles.proofSection}>
            <Text style={styles.proofTitle}>Upload Payment Proof</Text>
            {paymentProof ? (
              <View style={styles.proofContainer}>
                <Image source={{ uri: paymentProof }} style={styles.proofImage} />
                <TouchableOpacity
                  onPress={handleSelectPaymentProof}
                  style={styles.changeProofButton}
                >
                  <Text style={styles.changeProofText}>Change Image</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={handleSelectPaymentProof}
                style={styles.uploadButton}
                disabled={uploadingProof}
              >
                {uploadingProof ? (
                  <ActivityIndicator color="#00CFFF" />
                ) : (
                  <Text style={styles.uploadButtonText}>
                    Select Payment Proof Image
                  </Text>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {existingTransaction && (
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            ⚠️ You already have a pending transaction for this plan. Upload payment proof to complete your upgrade.
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[
          styles.payButton,
          (!paymentProof && plan && plan.monthlyFee > 0) && styles.payButtonDisabled,
        ]}
        onPress={handlePayment}
        disabled={loading || (!paymentProof && plan && plan.monthlyFee > 0)}
      >
        {loading ? (
          <ActivityIndicator color="#000" />
        ) : (
          <Text style={styles.payButtonText}>
            {plan && plan.monthlyFee === 0
              ? 'Activate Free Plan'
              : paymentProof
              ? 'Submit Payment Proof'
              : 'Upload Payment Proof'}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a0a0a',
  },
  errorText: {
    color: '#fff',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#00CFFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  summaryCard: {
    backgroundColor: '#1a1a2e',
    margin: 20,
    padding: 20,
    borderRadius: 12,
  },
  summaryTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#999',
  },
  summaryValue: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  paymentCard: {
    backgroundColor: '#1a1a2e',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
  },
  paymentTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  paymentNote: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  payButton: {
    backgroundColor: '#00CFFF',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  payButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
  },
  payButtonDisabled: {
    opacity: 0.5,
  },
  proofSection: {
    marginTop: 20,
  },
  proofTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  proofContainer: {
    alignItems: 'center',
  },
  proofImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
    resizeMode: 'contain',
    backgroundColor: '#0a0a0a',
  },
  changeProofButton: {
    backgroundColor: '#00CFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  changeProofText: {
    color: '#000',
    fontWeight: 'bold',
  },
  uploadButton: {
    backgroundColor: '#1a1a2e',
    borderWidth: 2,
    borderColor: '#00CFFF',
    borderStyle: 'dashed',
    padding: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  uploadButtonText: {
    color: '#00CFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  paymentDetails: {
    fontSize: 14,
    color: '#fff',
    marginTop: 8,
    lineHeight: 20,
  },
  infoCard: {
    backgroundColor: '#FFD70020',
    borderWidth: 1,
    borderColor: '#FFD700',
    margin: 20,
    marginTop: 0,
    padding: 16,
    borderRadius: 8,
  },
  infoText: {
    color: '#FFD700',
    fontSize: 14,
    lineHeight: 20,
  },
});

