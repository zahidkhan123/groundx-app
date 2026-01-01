// Booking Instructions & Info Section

// path: Playlio/src/screens/main/BookingFlowScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Modal,
  TextInput,
  Linking,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { launchImageLibrary } from 'react-native-image-picker';
import { bookingsAPI } from '../../api/bookings';
import { groundsAPI } from '../../api/grounds';
import Toast from 'react-native-toast-message';
import { formatTimeRange12Hour } from '../../utils/timeFormat';
import { getPaymentMethods, getWhatsAppNumber, PaymentMethod, DEFAULT_PAYMENT_METHODS, DEFAULT_WHATSAPP_NUMBER } from '../../config/paymentMethods';

interface BookingFlowScreenProps {
  navigation: any;
  route: {
    params: {
      groundId?: string;
      ground?: any;
      date?: string;
      startTime?: string;
      endTime?: string;
      slotPrice?: number;
      priceBreakdown?: any;
      // Scenario 2: Coming from BookingDetailScreen
      bookingId?: string;
    };
  };
}

export default function BookingFlowScreen({
  navigation,
  route,
}: BookingFlowScreenProps) {
  
  const { 
    groundId: paramGroundId, 
    ground: initialGround, 
    date: paramDate, 
    startTime: paramStartTime, 
    endTime: paramEndTime, 
    slotPrice, 
    priceBreakdown,
    bookingId 
  } = route.params;
  
  const [groundId, setGroundId] = useState<string | undefined>(paramGroundId);
  const [date, setDate] = useState<string | undefined>(paramDate);
  const [startTime, setStartTime] = useState<string | undefined>(paramStartTime);
  const [endTime, setEndTime] = useState<string | undefined>(paramEndTime);
  const [ground, setGround] = useState(initialGround);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!bookingId); // Load booking if bookingId provided
  const [step, setStep] = useState<'confirm' | 'payment'>(bookingId ? 'payment' : 'confirm');
  const [booking, setBooking] = useState<any>(null);
  const [paymentProof, setPaymentProof] = useState<string | null>(null);
  const [paymentProofAsset, setPaymentProofAsset] = useState<any>(null);
  const [paymentProofKey, setPaymentProofKey] = useState<string | null>(null);
  const [paymentProofUrl, setPaymentProofUrl] = useState<string | null>(null); // Uploaded URL
  const [paymentProofUploadedKey, setPaymentProofUploadedKey] = useState<string | null>(null); // Uploaded key
  const [uploadingProof, setUploadingProof] = useState(false); // Track upload status
  const [paymentMethod, setPaymentMethod] = useState<'jazzcash' | 'easypaisa' | 'card' | 'cash'>('jazzcash');
  const [userNote, setUserNote] = useState<string>('');
  const [calculatedPrice, setCalculatedPrice] = useState<number | null>(slotPrice || null);
  const [slotPriceBreakdown, setSlotPriceBreakdown] = useState<any>(priceBreakdown || null);
  const [transaction, setTransaction] = useState<any>(null);
  const [showProofModal, setShowProofModal] = useState(false);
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
          setPaymentMethod(methods[0].value as any);
        }
      } catch (error) {
        console.warn('Failed to load config, using defaults:', error);
      }
    };
    loadConfig();
  }, []);

  useEffect(() => {
    // If bookingId is provided, load the booking first
    if (bookingId) {
      loadBookingFromId();
    } else {
      // Scenario 1: Coming from GroundDetailScreen
      // Set price from route params if available
      if (slotPrice !== undefined && slotPrice !== null) {
        setCalculatedPrice(slotPrice);
      }
      if (priceBreakdown) {
        setSlotPriceBreakdown(priceBreakdown);
      }
      if (!ground && groundId) {
        loadGround();
      }
    }
  }, []);

  const loadBookingFromId = async () => {
    try {
      setInitialLoading(true);
      if (!bookingId) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Booking ID is required',
        });
        navigation.goBack();
        return;
      }

      const response = await bookingsAPI.getBookingById(bookingId);
      // CLEAR: removed - console.log("response innitialized", response);
      if (response.success) {
        const bookingData = response.data;
        setBooking(bookingData);
        // CLEAR: removed - console.log("bookingData.ground?._id", bookingData.groundId?._id);
        // Extract data from booking
        // Handle groundId - it might be an ObjectId object, so convert to string
        let extractedGroundId: string | undefined;
        if (bookingData.ground?._id) {
          // If ground is populated, use its _id
          extractedGroundId = typeof bookingData.ground._id === 'string' 
            ? bookingData.ground._id 
            : bookingData.ground._id?.toString?.() || String(bookingData.ground._id);
        } else if (bookingData.groundId) {
          // If groundId exists directly, convert it to string
          extractedGroundId = typeof bookingData.groundId._id === 'string' 
            ? bookingData.groundId._id
            : bookingData.groundId._id?.toString?.() || String(bookingData.groundId._id);
        }
        // CLEAR: removed - console.log("extractedGroundId",extractedGroundId)
        if (extractedGroundId) {
          setGroundId(extractedGroundId);
          
          // Set ground if available
          if (bookingData.ground) {
            setGround(bookingData.ground);
          } else {
            // Load ground if not included
            loadGroundById(extractedGroundId);
          }
        } else {
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Booking does not have a valid ground ID',
          });
          navigation.goBack();
          return;
        }
        
        if (bookingData.date) {
          setDate(bookingData.date);
        }
        if (bookingData.startTime) {
          setStartTime(bookingData.startTime);
        }
        if (bookingData.endTime) {
          setEndTime(bookingData.endTime);
        }
        
        // Set price breakdown if available
        if (bookingData.priceBreakdown) {
          setSlotPriceBreakdown(bookingData.priceBreakdown);
          if (bookingData.priceBreakdown.finalPrice) {
            setCalculatedPrice(bookingData.priceBreakdown.finalPrice);
          }
        } else if (bookingData.totalAmount) {
          setCalculatedPrice(bookingData.totalAmount);
        }
        
        // Set payment method if available
        if (bookingData.paymentMethod) {
          setPaymentMethod(bookingData.paymentMethod);
        }
        
        // Set transaction if available
        if (bookingData.transaction) {
          setTransaction(bookingData.transaction);
        }
        
        // Skip confirm step, go directly to payment
        setStep('payment');
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to load booking',
        });
        navigation.goBack();
      }
    } catch (error: any) {
      // not modifying error logging
      console.error('Failed to load booking:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to load booking',
      });
      navigation.goBack();
    } finally {
      setInitialLoading(false);
    }
  };

  const loadGroundById = async (id: string) => {
    // CLEAR: removed - console.log("loadGroundById", id);
    if (!id) {
      // not modifying error logging
      console.error('loadGroundById: No ID provided');
      return;
    }
    
    // Ensure ID is a string
    const groundIdString = typeof id === 'string' ? id : String(id);
    // CLEAR: removed - console.log(groundIdString, "groundIdString");
    try {
      const response = await groundsAPI.getGroundById(groundIdString);
      if (response.success) {
        setGround(response.data.ground);
      }
    } catch (error) {
      // not modifying error logging
      console.error('Failed to load ground:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load ground information',
      });
    }
  };

  const loadGround = async () => {
    if (!groundId) return;
    
    // Ensure groundId is a string
    const groundIdString = typeof groundId === 'string' ? groundId : String(groundId);
    
    try {
      const response = await groundsAPI.getGroundById(groundIdString);
      if (response.success) {
        setGround(response.data.ground);
        // If we don't have the price yet, fetch it from availability API
        if (!calculatedPrice && date && startTime && endTime) {
          loadSlotPrice(response.data.ground);
        }
      }
    } catch (error) {
      // not modifying error logging
      console.error('Failed to load ground:', error);
    }
  };

  const loadSlotPrice = async (groundData: any) => {
    if (!groundId || !date || !startTime || !endTime) return;
    
    // Ensure groundId is a string
    const groundIdString = typeof groundId === 'string' ? groundId : String(groundId);
    
    try {
      const response = await groundsAPI.getAvailability(groundIdString, date, '60');
      if (response.success && response.data.slots) {
        const slot = response.data.slots.find((s: any) => 
          s.startTime === startTime && s.endTime === endTime
        );
        if (slot) {
          if (slot.price) {
            setCalculatedPrice(slot.price);
          }
          if (slot.priceBreakdown) {
            setSlotPriceBreakdown(slot.priceBreakdown);
          }
        }
      }
    } catch (error) {
      // not modifying error logging
      console.error('Failed to load slot price:', error);
    }
  };

  // Calculate total using priceBreakdown from backend (includes all peak pricing)
  const calculateTotal = () => {
    // Priority: Use priceBreakdown.finalPrice (backend calculated with peak pricing)
    if (slotPriceBreakdown?.finalPrice !== undefined) {
      return slotPriceBreakdown.finalPrice;
    }
    // Fallback to calculatedPrice if available
    if (calculatedPrice !== null && calculatedPrice !== undefined) {
      return calculatedPrice;
    }
    // Last resort: simple calculation (should not happen if backend is working)
    if (!ground || !endTime || !startTime) return 0;
    const hours = parseInt(endTime.split(':')[0]) - parseInt(startTime.split(':')[0]);
    return ground.pricing.basePrice * hours;
  };

  const handleCreateBooking = async () => {
    if (!groundId || !date || !startTime || !endTime) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Missing required booking information',
      });
      return;
    }

    // Payment proof is REQUIRED for both cash (pay at venue) and online payment methods
    if (!paymentProof) {
      Toast.show({
        type: 'error',
        text1: 'Payment Proof Required',
        text2: paymentMethod === 'cash' 
          ? 'Please upload payment proof for 25% advance payment'
          : 'Please upload payment proof for online payment methods',
      });
      return;
    }

    // Ensure groundId is a string
    const groundIdString = typeof groundId === 'string' ? groundId : String(groundId);

    try {
      setLoading(true);
      
      // Calculate advance amount for pay at venue (25% of total) - REQUIRED
      const totalAmount = calculateTotal();
      const advanceAmount = paymentMethod === 'cash' 
        ? Math.round((totalAmount * 0.25) * 100) / 100 
        : undefined;

      // Check if payment proof is uploaded (should be uploaded when image was selected)
      if (paymentProof && !paymentProofUrl) {
        Toast.show({
          type: 'error',
          text1: 'Upload Required',
          text2: 'Please wait for the payment proof to finish uploading',
        });
        setLoading(false);
        return;
      }

      // Step 1: Create booking with already uploaded payment proof (if provided)
      const response = await bookingsAPI.createBooking({
        groundId: groundIdString,
        date,
        startTime,
        endTime,
        paymentMethod,
        advanceAmount: advanceAmount,
        paymentProof: paymentProofUrl || undefined,
        paymentProofKey: paymentProofUploadedKey || undefined,
        userNote: userNote.trim() || undefined,
      });
      
      if (response.success) {
        setBooking(response.data.booking);
        if (response.data.transaction) {
          setTransaction(response.data.transaction);
        }
        
        // Step 3: Handle success message based on payment method
        if (paymentMethod === 'cash') {
          Toast.show({
            type: 'success',
            text1: 'Booking Created',
            text2: 'Advance payment submitted. Waiting for admin verification',
          });
          // Navigate to MainTabs and then to Bookings tab
          navigation.reset({
            index: 0,
            routes: [{ name: 'MainTabs' as never }],
          });
          // Navigate to Bookings tab after reset
          setTimeout(() => {
            navigation.navigate('MainTabs', { screen: 'Bookings' });
          }, 100);
        } else {
          // For online payments, booking is created but may need additional proof upload
          Toast.show({
            type: 'success',
            text1: 'Booking Created',
            text2: 'Payment proof uploaded. Waiting for admin approval',
          });
          // Navigate to MainTabs and then to Bookings tab
          navigation.reset({
            index: 0,
            routes: [{ name: 'MainTabs' as never }],
          });
          // Navigate to Bookings tab after reset
          setTimeout(() => {
            navigation.navigate('MainTabs', { screen: 'Bookings' });
          }, 100);
        }
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to create booking',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to create booking',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImagePicker = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        includeBase64: false, // We'll use the upload service instead
      },
      async (response) => {
        // Handle user cancellation
        if (response.didCancel) {
          return;
        }

        // Handle errors from image picker
        if (response.errorCode) {
          let errorMessage = 'Failed to open image picker';
          
          switch (response.errorCode) {
            case 'permission':
              errorMessage = 'Permission to access photos was denied. Please enable it in settings.';
              break;
            case 'others':
              errorMessage = response.errorMessage || 'Failed to open image picker';
              break;
            default:
              errorMessage = response.errorMessage || 'An error occurred while selecting image';
          }
          
          Toast.show({
            type: 'error',
            text1: 'Image Picker Error',
            text2: errorMessage,
          });
          return;
        }

        // Handle successful image selection
        if (response.assets && response.assets[0]) {
          const asset = response.assets[0];
          if (asset.uri) {
            // Set local image for preview
            setPaymentProof(asset.uri);
            setPaymentProofAsset(asset);
            setPaymentProofKey(`proofs/${Date.now()}.jpg`);
            
            // Upload image immediately
            try {
              setUploadingProof(true);
              const uploadService = require('../../services/uploadService').default;
              const uploadResult = await uploadService.uploadImages([asset.uri], 'proofs', [asset]);
              
              if (uploadResult.success && uploadResult.data && uploadResult.data.length > 0) {
                setPaymentProofUrl(uploadResult.data[0].url);
                setPaymentProofUploadedKey(uploadResult.data[0].key);
                Toast.show({
                  type: 'success',
                  text1: 'Image Uploaded',
                  text2: 'Payment proof uploaded successfully',
                });
              } else {
                throw new Error(uploadResult.message || 'Upload failed');
              }
            } catch (uploadError: any) {
              console.error('Payment proof upload error:', uploadError);
              Toast.show({
                type: 'error',
                text1: 'Upload Failed',
                text2: uploadError.message || 'Failed to upload payment proof. Please try again.',
              });
              // Clear the selected image and uploaded data if upload fails
              setPaymentProof(null);
              setPaymentProofAsset(null);
              setPaymentProofKey(null);
              setPaymentProofUrl(null);
              setPaymentProofUploadedKey(null);
            } finally {
              setUploadingProof(false);
            }
          } else {
            Toast.show({
              type: 'error',
              text1: 'Error',
              text2: 'Failed to get image URI',
            });
          }
        } else {
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'No image selected',
          });
        }
      }
    );
  };

  const handleUploadProof = async () => {
    if (!paymentProof || !booking) {
      Toast.show({
        type: 'error',
        text1: 'Please select payment proof image',
      });
      return;
    }

    try {
      setLoading(true);
      
      // Upload file to S3 first using upload service
      const uploadService = require('../../services/uploadService').default;
      let proofUrl: string;
      let proofKey: string;

      try {
        // Use uploadImages with single file (it handles arrays)
        // Pass asset object if available for better file handling
        const assets = paymentProofAsset ? [paymentProofAsset] : null;
        const uploadResult = await uploadService.uploadImages([paymentProof], 'proofs', assets);
        
        if (uploadResult.success && uploadResult.data && uploadResult.data.length > 0) {
          proofUrl = uploadResult.data[0].url;
          proofKey = uploadResult.data[0].key;
        } else {
          throw new Error(uploadResult.message || 'Upload failed');
        }
      } catch (uploadError: any) {
        // not modifying error logging
        console.error('S3 upload failed:', uploadError);
        Toast.show({
          type: 'error',
          text1: 'Upload Failed',
          text2: uploadError.message || 'Failed to upload image. Please try again.',
        });
        return;
      }

      const response = await bookingsAPI.uploadProof(booking._id, {
        paymentProof: proofUrl,
        paymentProofKey: proofKey,
        paymentMethod,
      });

      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Payment Proof Uploaded',
          text2: 'Waiting for admin approval',
        });
        // Navigate to MainTabs and then to Bookings tab
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' as never }],
        });
        // Navigate to Bookings tab after reset
        setTimeout(() => {
          navigation.navigate('MainTabs', { screen: 'Bookings' });
        }, 100);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to upload proof',
        });
      }
    } catch (error: any) {
      // not modifying error logging
      console.error('Upload proof error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to upload proof',
      });
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
            <Text style={styles.loadingText}>Loading booking...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (step === 'confirm') {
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
            <Text style={styles.headerTitle}>Confirm Booking</Text>
            <View style={styles.backButton} />
          </View>
          <ScrollView style={styles.scrollView}>
          <View style={styles.content}>

            {ground && (
              <>
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Ground</Text>
                  <Text style={styles.sectionText}>{ground.name}</Text>
                  <Text style={styles.sectionSubtext}>
                    {ground.location.city}, {ground.location.country}
                  </Text>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Date & Time</Text>
                  {date && (
                    <Text style={styles.sectionText}>
                      {new Date(date).toLocaleDateString()}
                    </Text>
                  )}
                  {startTime && endTime ? (
                    <Text style={styles.sectionSubtext}>
                      {formatTimeRange12Hour(startTime, endTime)}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Pricing</Text>
                  {slotPriceBreakdown && (
                    <>
                      <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>Base Price:</Text>
                        <Text style={styles.priceValue}>
                          PKR {slotPriceBreakdown.basePrice.toFixed(0)}
                        </Text>
                      </View>
                      {slotPriceBreakdown.peakHourAdjustments?.length > 0 && (
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>Peak Hours:</Text>
                          <Text style={[styles.priceValue, styles.peakPriceValue]}>
                            +PKR {slotPriceBreakdown.peakHourAdjustments.reduce((sum: number, adj: any) => sum + adj.amount, 0).toFixed(0)}
                          </Text>
                        </View>
                      )}
                      {slotPriceBreakdown.peakDayAdjustments?.length > 0 && (
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>Peak Days:</Text>
                          <Text style={[styles.priceValue, styles.peakPriceValue]}>
                            +PKR {slotPriceBreakdown.peakDayAdjustments.reduce((sum: number, adj: any) => sum + adj.amount, 0).toFixed(0)}
                          </Text>
                        </View>
                      )}
                    </>
                  )}
                  {!slotPriceBreakdown && (
                    <>
                      <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>Base Price:</Text>
                        <Text style={styles.priceValue}>
                          PKR {ground.pricing.basePrice}/hour
                        </Text>
                      </View>
                      {endTime && startTime && (
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>Duration:</Text>
                          <Text style={styles.priceValue}>
                            {parseInt(endTime.split(':')[0]) - parseInt(startTime.split(':')[0])} hours
                          </Text>
                        </View>
                      )}
                    </>
                  )}
                  <View style={[styles.priceRow, styles.totalRow]}>
                    <Text style={styles.totalLabel}>Total:</Text>
                    <Text style={styles.totalValue}>PKR {calculateTotal().toFixed(0)}</Text>
                  </View>
                </View>

                {/* Payment Method Selection */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Payment Method</Text>
                  <View style={styles.paymentMethods}>
                    {paymentMethods.map((method) => (
                      <TouchableOpacity
                        key={method.value}
                        style={[
                          styles.paymentMethodButton,
                          paymentMethod === method.value && styles.paymentMethodButtonSelected,
                        ]}
                        onPress={() => {
                          setPaymentMethod(method.value as any);
                          // Clear payment proof and uploaded data when switching payment methods
                          setPaymentProof(null);
                          setPaymentProofAsset(null);
                          setPaymentProofUrl(null);
                          setPaymentProofUploadedKey(null);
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
                </View>

                {/* WhatsApp Button for Bank Account Details - Show for all payment methods except cash */}
                {/* {paymentMethod == 'cash' && ( */}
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
                {/* )} */}

                {/* Advance Payment Info Box for Pay at Venue */}
                {paymentMethod === 'cash' && (
                  <View style={[styles.section, styles.advancePaymentBox]}>
                    <View style={styles.infoBoxHeader}>
                      <Icon name="information-circle" size={24} color="#00FFA3" />
                      <Text style={styles.infoBoxTitle}>Pay at Venue - Advance Required</Text>
                    </View>
                    <Text style={styles.infoBoxText}>
                      To confirm your booking, please pay 25% advance and upload payment proof. Admin will verify and approve your booking.
                    </Text>
                    <View style={styles.advanceBreakdown}>
                      <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>Total Booking Amount:</Text>
                        <Text style={styles.priceValue}>PKR {calculateTotal().toFixed(0)}</Text>
                      </View>
                      <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>Advance Amount (25%):</Text>
                        <Text style={[styles.priceValue, styles.advanceAmount]}>
                          PKR {Math.round((calculateTotal() * 0.25) * 100) / 100}
                        </Text>
                      </View>
                      <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>Remaining (Pay at Venue):</Text>
                        <Text style={styles.priceValue}>
                          PKR {Math.round((calculateTotal() * 0.75) * 100) / 100}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.warningBox}>
                      <Icon name="warning-outline" size={16} color="#FFA500" />
                      <Text style={styles.warningText}>
                        Booking will be confirmed after admin verification. Advance amount may be non-refundable.
                      </Text>
                    </View>
                  </View>
                )}

                {/* Payment Proof Upload - Show for both cash (advance) and online payment methods */}
                {true && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                      {paymentMethod === 'cash' ? 'Advance Payment Proof' : 'Payment Proof'}
                    </Text>
                    <Text style={[styles.infoText, { marginBottom: 8 }]}>
                      {paymentMethod === 'cash' 
                        ? 'Required: Upload screenshot of your 25% advance payment transaction. Admin will verify and approve your booking.'
                        : 'Please upload a screenshot or photo of your payment transaction'}
                    </Text>
                    <TouchableOpacity
                      style={[styles.imagePickerButton, uploadingProof && styles.imagePickerButtonDisabled]}
                      onPress={handleImagePicker}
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
                          {paymentProofUrl && !uploadingProof && (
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
                    {paymentProofUrl && !uploadingProof && (
                      <Text style={[styles.infoText, { marginTop: 8, color: '#00FFA3' }]}>
                        ✓ Payment proof uploaded successfully
                      </Text>
                    )}
                    {paymentMethod === 'cash' && !uploadingProof && !paymentProofUrl && (
                      <Text style={[styles.infoText, { marginTop: 8 }]}>
                        Your booking will be confirmed after verification.
                      </Text>
                    )}
                    {paymentMethod !== 'cash' && !uploadingProof && !paymentProofUrl && (
                      <Text style={[styles.infoText, { marginTop: 8 }]}>
                        Your booking will be confirmed after admin approval.
                      </Text>
                    )}
                  </View>
                )}

                {/* Optional Note Field for Pay at Venue */}
                {paymentMethod === 'cash' && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Reference / Note (Optional)</Text>
                    <Text style={[styles.infoText, { marginBottom: 8 }]}>
                      Transaction ID, sender name, or any message for ground owner
                    </Text>
                    <View style={styles.textInputContainer}>
                      <TextInput
                        style={styles.textInput}
                        placeholder="e.g., Transaction ID: 123456, Sender: John Doe"
                        placeholderTextColor="#666"
                        value={userNote}
                        onChangeText={setUserNote}
                        multiline
                        maxLength={500}
                      />
                    </View>
                  </View>
                )}

                {/* BEGIN: Custom Info Section per prompt */}
                <View style={[styles.section, { marginTop: 12, backgroundColor: 'rgba(0,0,0,0.22)', borderRadius: 10, padding: 14 }]}>
                  <Text style={styles.sectionTitle}>Important Information</Text>
                  <Text style={styles.sectionText}>• Arrive 10 minutes early</Text>
                  <Text style={styles.sectionText}>• Proper attire</Text>
                  <Text style={styles.sectionText}>• Cancellation policy (6 hours)</Text>
                  <Text style={[styles.sectionSubtext, { marginTop: 10 }]}>
                    Contact us if you need to reschedule your booking
                  </Text>
                </View>
                {/* END: Custom Info Section */}

              </>
            )}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            disabled={loading}
            onPress={handleCreateBooking}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                {!paymentProof 
                  ? 'Upload Proof & Confirm' 
                  : 'Confirm Booking'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // Helper function to format payment method display name
  const getPaymentMethodDisplay = (method: string) => {
    const methodMap: { [key: string]: string } = {
      'cash': 'Pay at Venue',
      'jazzcash': 'JazzCash',
      'easypaisa': 'EasyPaisa',
      'card': 'Card',
    };
    return methodMap[method] || method;
  };

  // Helper function to get payment status
  const getPaymentStatus = () => {
    if (!transaction && !booking) return 'Pending';
    const txStatus = transaction?.status || booking?.paymentStatus;
    if (txStatus === 'received' || txStatus === 'paid') return 'Paid';
    if (transaction?.paymentProof || booking?.paymentProof) return 'Verification Pending';
    return 'Pending';
  };

  // Check if payment proof should be shown
  const shouldShowPaymentProofUpload = () => {
    if (paymentMethod === 'cash') return false;
    const status = getPaymentStatus();
    if (status === 'Paid') return false;
    if (status === 'Verification Pending') return false;
    return true;
  };

  // Check if payment proof exists
  const hasPaymentProof = () => {
    return !!(transaction?.paymentProof || booking?.paymentProof);
  };

  // Get payment proof URL
  const getPaymentProofUrl = () => {
    return transaction?.paymentProof || booking?.paymentProof || null;
  };

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              // If we came from bookingId, go back to previous screen
              // Otherwise, go back to confirm step
              if (bookingId) {
                navigation.goBack();
              } else {
                setStep('confirm');
              }
            }}
          >
            <Icon name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Payment Details</Text>
          <View style={styles.backButton} />
        </View>
        <ScrollView style={styles.scrollView}>
        <View style={styles.content}>

          {/* Payment Status Display */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Method</Text>
            <Text style={styles.sectionText}>{getPaymentMethodDisplay(paymentMethod)}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Status</Text>
            <Text style={[styles.sectionText, { 
              color: getPaymentStatus() === 'Paid' ? '#00FFA3' : 
                     getPaymentStatus() === 'Verification Pending' ? '#FFA500' : '#FFFFFF' 
            }]}>
              {getPaymentStatus()}
            </Text>
            {getPaymentStatus() === 'Paid' && transaction?._id && (
              <Text style={styles.sectionSubtext}>
                Transaction ID: {transaction._id.toString().slice(-8).toUpperCase()}
              </Text>
            )}
          </View>

          {/* View Payment Proof Button */}
          {hasPaymentProof() && (
            <View style={styles.section}>
              <TouchableOpacity
                style={[styles.button, { marginTop: 8 }]}
                onPress={() => {
                  setShowProofModal(true);
                }}
              >
                <Icon name="eye-outline" size={20} color="#000" style={{ marginRight: 8 }} />
                <Text style={styles.buttonText}>View Payment Proof</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Payment Proof Upload Section - Only show if needed */}
          {shouldShowPaymentProofUpload() && (
            <>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Payment Proof</Text>
                <TouchableOpacity
                  style={[styles.imagePickerButton, uploadingProof && styles.imagePickerButtonDisabled]}
                  onPress={handleImagePicker}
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
                      {paymentProofUrl && !uploadingProof && (
                        <View style={[styles.uploadOverlay, styles.uploadSuccess]}>
                          <Icon name="checkmark-circle" size={32} color="#00FFA3" />
                          <Text style={styles.uploadText}>Uploaded</Text>
                        </View>
                      )}
                    </View>
                  ) : (
                    <View style={styles.imagePickerPlaceholder}>
                      <Icon name="camera-outline" size={48} color="#666" />
                      <Text style={styles.imagePickerText}>Tap to select image</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              <View style={styles.section}>
                {uploadingProof && (
                  <Text style={[styles.infoText, { color: '#00FFA3' }]}>
                    Uploading payment proof...
                  </Text>
                )}
                {paymentProofUrl && !uploadingProof && (
                  <Text style={[styles.infoText, { color: '#00FFA3' }]}>
                    ✓ Payment proof uploaded successfully
                  </Text>
                )}
                {!uploadingProof && !paymentProofUrl && (
                  <Text style={styles.infoText}>
                    Please upload a screenshot or photo of your payment transaction.
                    Your booking will be confirmed after admin approval.
                  </Text>
                )}
              </View>
            </>
          )}

          {/* Important Information Section */}
          <View style={[styles.section, { marginTop: 12, backgroundColor: 'rgba(0,0,0,0.22)', borderRadius: 10, padding: 14 }]}>
            <Text style={styles.sectionTitle}>Important Information</Text>
            <Text style={styles.sectionText}>• Arrive 10 minutes early</Text>
            <Text style={styles.sectionText}>• Proper attire</Text>
            <Text style={styles.sectionText}>• Cancellation policy (6 hours)</Text>
            <Text style={[styles.sectionSubtext, { marginTop: 10 }]}>
              Contact us if you need to reschedule your booking
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Upload Button - Only show if payment proof upload is needed */}
      {shouldShowPaymentProofUpload() && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.button, (!paymentProof || loading) && styles.buttonDisabled]}
            disabled={!paymentProof || loading}
            onPress={handleUploadProof}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Upload & Submit</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
      
      {/* Payment Proof Modal */}
      <Modal
        visible={showProofModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowProofModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Payment Proof</Text>
              <TouchableOpacity
                onPress={() => setShowProofModal(false)}
                style={styles.modalCloseButton}
              >
                <Icon name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            {getPaymentProofUrl() && (
              <Image
                source={{ uri: getPaymentProofUrl()! }}
                style={styles.modalImage}
                resizeMode="contain"
              />
            )}
          </View>
        </View>
      </Modal>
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 24,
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
  sectionText: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  sectionSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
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
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  peakPriceValue: {
    color: '#FF9800',
  },
  paymentMethods: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  paymentMethodButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  paymentMethodButtonSelected: {
    backgroundColor: '#00FFA3',
  },
  paymentMethodText: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  paymentMethodTextSelected: {
    color: '#000',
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
  footer: {
    padding: 16,
    backgroundColor: "transparent",
    // borderTopWidth: 1,
    // borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  button: {
    backgroundColor: '#00FFA3',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#666',
  },
  buttonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '90%',
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalImage: {
    width: '100%',
    height: 400,
  },
  advancePaymentBox: {
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.3)',
  },
  infoBoxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoBoxTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00FFA3',
    marginLeft: 8,
  },
  infoBoxText: {
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 20,
    marginBottom: 16,
  },
  advanceBreakdown: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  advanceAmount: {
    color: '#00FFA3',
    fontWeight: 'bold',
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
    fontSize: 12,
    color: '#FFA500',
    marginLeft: 8,
    flex: 1,
    lineHeight: 16,
  },
  textInputContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  textInput: {
    color: '#FFFFFF',
    fontSize: 14,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  whatsappButton: {
    backgroundColor: 'rgba(37, 211, 102, 0.15)',
    borderWidth: 2,
    borderColor: '#25D366',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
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
});
