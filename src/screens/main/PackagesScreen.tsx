import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useAuth } from '../../context/AuthContext';
import { usePackages } from '../../hooks/usePackages';
import { useCredits } from '../../hooks/useCredits';
import * as packageService from '../../services/packageService';
import { Package } from '../../services/packageService';
import { getPaymentMethods, getWhatsAppNumber, PaymentMethod, DEFAULT_PAYMENT_METHODS, DEFAULT_WHATSAPP_NUMBER } from '../../config/paymentMethods';

export default function PackagesScreen({ navigation: _navigation }: any) {
  const { token } = useAuth();
  const {
    packages,
    loading: packagesLoading,
    refetch: refetchPackages,
  } = usePackages();
  const { refetch: refetchCredits } = useCredits();
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [paymentProof, setPaymentProof] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<string>('jazzcash');
  const [purchasing, setPurchasing] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(DEFAULT_PAYMENT_METHODS);
  const [whatsappNumber, setWhatsappNumber] = useState<string>(DEFAULT_WHATSAPP_NUMBER);

  useEffect(() => {
    // Load payment methods and WhatsApp number from backend config
    const loadConfig = async () => {
      try {
        const [methods, whatsapp] = await Promise.all([
          getPaymentMethods(),
          getWhatsAppNumber(),
        ]);
        setPaymentMethods(methods);
        setWhatsappNumber(whatsapp);
        // Set default payment method to first available
        if (methods.length > 0) {
          setPaymentMethod(methods[0].value);
        }
      } catch (error) {
        console.warn('Failed to load config, using defaults:', error);
      }
    };
    loadConfig();
  }, []);

  const handlePurchase = async () => {
    if (!selectedPackage || !token) {
      Alert.alert('Error', 'Please select a package');
      return;
    }

    try {
      setPurchasing(true);
      await packageService.purchasePackage(
        token,
        selectedPackage.packageId,
        paymentProof || 'Paid to Admin',
      );
      Alert.alert(
        'Success',
        'Purchase request submitted. Waiting for admin approval.',
      );
      setShowPurchaseModal(false);
      setSelectedPackage(null);
      setPaymentProof('');
      refetchPackages();
      refetchCredits();
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to purchase package',
      );
    } finally {
      setPurchasing(false);
    }
  };

  const getPackageIcon = (pkg: Package) => {
    if (pkg.boostCredits > 0) return '🚀';
    if (pkg.featuredCredits > 0) return '⭐';
    return '📝';
  };

  if (packagesLoading) {
    return (
      <SafeAreaView style={styles.centerContainer} edges={['top', 'bottom']}>
        <ActivityIndicator size="large" color="#00CFFF" />
        <Text style={styles.loadingText}>Loading packages...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <LinearGradient
            colors={['#00FFA3', '#00CFFF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.titleGradient}
          >
            <Text style={styles.title}>Buy Packages</Text>
          </LinearGradient>
          <Text style={styles.subtitle}>
            Unlock more features and boost your ads visibility
          </Text>
        </View>

        {/* Credits Display */}
        <CreditsBanner />

        {/* Packages Grid */}
        <View style={styles.packagesGrid}>
          {packages.map(pkg => (
            <View key={pkg._id} style={styles.packageCard}>
              <View style={styles.cardContent}>
                {/* Package Header */}
                <View style={styles.packageHeader}>
                  <Text style={styles.packageIcon}>{getPackageIcon(pkg)}</Text>
                  <Text style={styles.packageName}>{pkg.packageName}</Text>
                </View>

                {/* Description */}
                {pkg.description && (
                  <Text style={styles.packageDescription}>
                    {pkg.description}
                  </Text>
                )}

                {/* Credits List */}
                <View style={styles.creditsList}>
                  {pkg.adsCredits > 0 && (
                    <View style={styles.creditRow}>
                      <Text style={styles.creditIconGreen}>📝</Text>
                      <Text style={styles.creditText}>
                        {pkg.adsCredits} Ad Credits
                      </Text>
                    </View>
                  )}
                  {pkg.featuredCredits > 0 && (
                    <View style={styles.creditRow}>
                      <Text style={styles.creditIconYellow}>⭐</Text>
                      <Text style={styles.creditText}>
                        {pkg.featuredCredits} Featured Tags
                      </Text>
                    </View>
                  )}
                  {pkg.boostCredits > 0 && (
                    <View style={styles.creditRow}>
                      <Text style={styles.creditIconPurple}>🚀</Text>
                      <Text style={styles.creditText}>
                        {pkg.boostCredits} Boost Credits
                      </Text>
                    </View>
                  )}
                </View>

                {/* Price */}
                <View style={styles.priceRow}>
                  <Text style={styles.price}>Rs {pkg.price}</Text>
                </View>

                {/* Buy Button */}
                <TouchableOpacity
                  onPress={() => {
                    setSelectedPackage(pkg);
                    setShowPurchaseModal(true);
                  }}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['#00CFFF', '#00FFA3']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.buyButton}
                  >
                    <Text style={styles.buyButtonIcon}>🛒</Text>
                    <Text style={styles.buyButtonText}>Buy Now</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Purchase Modal */}
      <Modal
        visible={showPurchaseModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPurchaseModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Purchase Package</Text>
              <TouchableOpacity onPress={() => setShowPurchaseModal(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedPackage && (
              <>
                <Text style={styles.modalDescription}>
                  {selectedPackage.packageName} - Rs {selectedPackage.price}
                </Text>

                {/* Payment Method Selection */}
                <Text style={styles.inputLabel}>Payment Method</Text>
                <View style={styles.paymentMethodsContainer}>
                  {paymentMethods.map((method) => (
                    <TouchableOpacity
                      key={method.value}
                      style={[
                        styles.paymentMethodButton,
                        paymentMethod === method.value && styles.paymentMethodButtonSelected,
                      ]}
                      onPress={() => {
                        setPaymentMethod(method.value);
                        setPaymentProof('');
                      }}
                    >
                      <Text
                        style={[
                          styles.paymentMethodText,
                          paymentMethod === method.value && styles.paymentMethodTextSelected,
                        ]}
                      >
                        {method.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* WhatsApp Link for Bank Account Details */}
                {(paymentMethod === 'jazzcash' || paymentMethod === 'easypaisa' || paymentMethod === 'card') && (
                  <TouchableOpacity
                    style={styles.whatsappButton}
                    onPress={() => {
                      const phoneNumber = whatsappNumber.replace(/[^0-9]/g, '');
                      Linking.openURL(`whatsapp://send?phone=${phoneNumber}&text=Please provide bank account details for payment`);
                    }}
                  >
                    <Text style={styles.whatsappButtonText}>
                      📱 Get Bank Account Details via WhatsApp: {whatsappNumber}
                    </Text>
                  </TouchableOpacity>
                )}

                <Text style={styles.inputLabel}>Payment Proof (Optional)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter payment details or 'Paid to Admin'"
                  placeholderTextColor="#666"
                  value={paymentProof}
                  onChangeText={setPaymentProof}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
                <Text style={styles.inputHint}>
                  Upload screenshot or enter payment confirmation details
                </Text>

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => {
                      setShowPurchaseModal(false);
                      setPaymentProof('');
                      setPaymentMethod('jazzcash');
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.confirmButtonWrapper}
                    onPress={handlePurchase}
                    disabled={purchasing}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#00CFFF', '#00FFA3']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.confirmButtonInner}
                    >
                      {purchasing ? (
                        <ActivityIndicator color="#000" />
                      ) : (
                        <Text style={styles.confirmButtonText}>
                          Confirm Purchase
                        </Text>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function CreditsBanner() {
  const { adsCredits, featuredCredits, boostCredits, freeAdsRemaining } =
    useCredits();

  return (
    <View style={styles.creditsCard}>
      <Text style={styles.creditsTitle}>Your Credits</Text>
      <View style={styles.creditsGrid}>
        <View style={styles.creditBox}>
          <Text style={styles.creditValueCyan}>{freeAdsRemaining} / 2</Text>
          <Text style={styles.creditLabel}>Free Ads</Text>
        </View>
        <View style={styles.creditBox}>
          <Text style={styles.creditValueGreen}>{adsCredits}</Text>
          <Text style={styles.creditLabel}>Ad Credits</Text>
        </View>
        <View style={styles.creditBox}>
          <Text style={styles.creditValueYellow}>{featuredCredits}</Text>
          <Text style={styles.creditLabel}>Featured</Text>
        </View>
        <View style={styles.creditBox}>
          <Text style={styles.creditValuePurple}>{boostCredits}</Text>
          <Text style={styles.creditLabel}>Boost</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: '#fff',
    marginTop: 12,
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 48,
    alignItems: 'center',
  },
  titleGradient: {
    paddingHorizontal: 2,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 16,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#000',
    paddingLeft: 24,
    paddingRight: 24,
  },
  subtitle: {
    fontSize: 18,
    color: '#999',
    textAlign: 'center',
  },
  // Credits Card
  creditsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  creditsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  creditsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  creditBox: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
  },
  creditValueCyan: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00CFFF',
    marginBottom: 4,
  },
  creditValueGreen: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00FFA3',
    marginBottom: 4,
  },
  creditValueYellow: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 4,
  },
  creditValuePurple: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#A855F7',
    marginBottom: 4,
  },
  creditLabel: {
    fontSize: 14,
    color: '#999',
  },
  // Packages Grid
  packagesGrid: {
    gap: 24,
  },
  packageCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  cardContent: {
    padding: 24,
  },
  packageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  packageIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  packageName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    flex: 1,
  },
  packageDescription: {
    fontSize: 14,
    color: '#999',
    marginBottom: 24,
  },
  creditsList: {
    marginBottom: 24,
    gap: 8,
  },
  creditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  creditIconGreen: {
    fontSize: 16,
    color: '#00FFA3',
  },
  creditIconYellow: {
    fontSize: 16,
    color: '#FFD700',
  },
  creditIconPurple: {
    fontSize: 16,
    color: '#A855F7',
  },
  creditText: {
    fontSize: 14,
    color: '#fff',
  },
  priceRow: {
    marginBottom: 24,
  },
  price: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#00CFFF',
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    padding: 1,
    gap: 8,
    height: 40,
  },
  buyButtonIcon: {
    fontSize: 16,
  },
  buyButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  // Modal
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
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  closeButton: {
    fontSize: 24,
    color: '#999',
  },
  modalDescription: {
    fontSize: 14,
    color: '#999',
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 14,
    minHeight: 100,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  inputHint: {
    fontSize: 14,
    color: '#999',
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButtonWrapper: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  confirmButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    padding: 1,
    gap: 8,
    height: 40,
    flex: 1,
  },
  confirmButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  paymentMethodsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  paymentMethodButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 8,
  },
  paymentMethodButtonSelected: {
    backgroundColor: 'rgba(0, 255, 163, 0.2)',
    borderColor: '#00FFA3',
  },
  paymentMethodText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  paymentMethodTextSelected: {
    color: '#00FFA3',
    fontWeight: '600',
  },
  whatsappButton: {
    backgroundColor: 'rgba(37, 211, 102, 0.2)',
    borderWidth: 1,
    borderColor: '#25D366',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  whatsappButtonText: {
    color: '#25D366',
    fontSize: 14,
    fontWeight: '600',
  },
});
