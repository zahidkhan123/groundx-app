// path: Playlio/src/screens/main/OwnerGroundsScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { groundsAPI, Ground } from '../../api/grounds';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Toast from 'react-native-toast-message';

interface OwnerGroundsScreenProps {
  navigation: any;
}

export default function OwnerGroundsScreen({ navigation }: OwnerGroundsScreenProps) {
  const { user } = useAuth();
  const [grounds, setGrounds] = useState<Ground[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isVerified, setIsVerified] = useState<boolean | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<any>(null);

  useEffect(() => {
    loadGrounds();
    checkVerificationStatus();
  }, []);

  const checkVerificationStatus = async () => {
    try {
      // Check user profile for verification status
      const response = await api.get('/auth/profile');
      const userData = response.data?.data?.user || response.data?.user || response.data;
      setIsVerified(userData?.isVerified || false);
      
      // Check verification request status
      try {
        const statusResponse = await api.get('/verification/status');
        setVerificationStatus(statusResponse.data?.data);
      } catch (error) {
        // Ignore if verification status endpoint fails
      }
    } catch (error) {
      console.error('Failed to check verification status:', error);
    }
  };

  const loadGrounds = async () => {
    try {
      setLoading(true);
      const response = await groundsAPI.getMyGrounds();
      if (response.success) {
        setGrounds(response.data.grounds || []);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to load grounds',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to load grounds',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadGrounds();
  };

  const handleSubmit = async (groundId: string) => {
    // Check verification status first
    if (isVerified === false) {
      Alert.alert(
        'Verification Required',
        'You need to be verified to submit grounds for approval. Would you like to submit a verification request?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Get Verified',
            onPress: () => {
              navigation.navigate('Verification');
            },
          },
        ]
      );
      return;
    }

    Alert.alert(
      'Submit for Approval',
      'Are you sure you want to submit this ground for approval?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit',
          onPress: async () => {
            try {
              const response = await groundsAPI.submitGround(groundId);
              if (response.success) {
                Toast.show({
                  type: 'success',
                  text1: 'Success',
                  text2: 'Ground submitted for approval',
                });
                loadGrounds();
              } else {
                const errorMessage = response.message || 'Failed to submit ground';
                if (errorMessage.includes('verified')) {
                  Alert.alert(
                    'Verification Required',
                    errorMessage + '\n\nWould you like to get verified?',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Get Verified',
                        onPress: () => {
                          navigation.navigate('Verification');
                        },
                      },
                    ]
                  );
                } else {
                  Toast.show({
                    type: 'error',
                    text1: 'Error',
                    text2: errorMessage,
                  });
                }
              }
            } catch (error: any) {
              const errorMessage = error.response?.data?.message || error.message || 'Failed to submit ground';
              if (errorMessage.includes('verified') || errorMessage.includes('Only verified')) {
                Alert.alert(
                  'Verification Required',
                  errorMessage + '\n\nWould you like to get verified?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Get Verified',
                      onPress: () => {
                        Alert.alert(
                          'Get Verified',
                          'Please visit the website to submit your verification request, or contact support.',
                          [{ text: 'OK' }]
                        );
                      },
                    },
                  ]
                );
              } else {
                Toast.show({
                  type: 'error',
                  text1: 'Error',
                  text2: errorMessage,
                });
              }
            }
          },
        },
      ]
    );
  };

  const handleDelete = (groundId: string) => {
    Alert.alert(
      'Delete Ground',
      'Are you sure you want to delete this ground? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // TODO: Implement delete API call when available
              Toast.show({
                type: 'info',
                text1: 'Info',
                text2: 'Delete functionality coming soon',
              });
            } catch (error: any) {
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error.message || 'Failed to delete ground',
              });
            }
          },
        },
      ]
    );
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; label: string }> = {
      approved: { color: '#4CAF50', label: 'Approved' },
      pending: { color: '#FF9800', label: 'Pending' },
      rejected: { color: '#F44336', label: 'Rejected' },
      draft: { color: '#9E9E9E', label: 'Draft' },
    };

    const config = statusConfig[status] || statusConfig.draft;

    return (
      <View style={[styles.statusBadge, { backgroundColor: config.color }]}>
        <Text style={styles.statusText}>{config.label}</Text>
      </View>
    );
  };

  const renderVerificationBanner = () => {
    if (isVerified === true) return null;
    
    const requestStatus = verificationStatus?.request?.status;
    
    if (requestStatus === 'pending') {
      return (
        <View style={styles.verificationBanner}>
          <Icon name="time-outline" size={20} color="#FF9800" />
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>Verification Request Pending</Text>
            <Text style={styles.bannerText}>
              Your verification request is under review. You'll be able to submit grounds once approved.
            </Text>
          </View>
        </View>
      );
    }
    
    if (requestStatus === 'rejected') {
      return (
        <View style={[styles.verificationBanner, styles.rejectedBanner]}>
          <Icon name="close-circle-outline" size={20} color="#F44336" />
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>Verification Request Rejected</Text>
            <Text style={styles.bannerText}>
              {verificationStatus?.request?.rejectionReason || 'Your verification request was rejected. Please submit a new request.'}
            </Text>
          </View>
        </View>
      );
    }
    
    // Not verified and no pending request
    return (
      <View style={[styles.verificationBanner, styles.notVerifiedBanner]}>
        <Icon name="shield-outline" size={20} color="#2196F3" />
        <View style={styles.bannerContent}>
          <Text style={styles.bannerTitle}>Verification Required</Text>
          <Text style={styles.bannerText}>
            You need to be verified to submit grounds for approval. Get verified to unlock full features.
          </Text>
        </View>
              <TouchableOpacity
                style={styles.verifyButton}
                onPress={() => {
                  navigation.navigate('Verification');
                }}
              >
                <Text style={styles.verifyButtonText}>Get Verified</Text>
              </TouchableOpacity>
      </View>
    );
  };

  const renderGroundItem = ({ item }: { item: Ground }) => {
    console.log('item', item);
    return (
    <TouchableOpacity
      style={styles.groundCard}
      onPress={() => navigation.navigate('GroundDetail', { groundId: item._id })}
    >
      {item.images && item.images.length > 0 && (
        <Image source={{ uri: item.images[0].url }} style={styles.groundImage} />
      )}
      <View style={styles.groundContent}>
        <View style={styles.groundHeader}>
          <Text style={styles.groundName}>{item.name}</Text>
          {getStatusBadge(item.status)}
        </View>
        <Text style={styles.groundLocation}>
          {item.location.city}, {item.location.country}
        </Text>
        <Text style={styles.groundPrice}>PKR {item.pricing.basePrice}/hour</Text>
        <View style={styles.groundActions}>
          {item.status === 'draft' && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleSubmit(item._id)}
            >
              <Icon name="send-outline" size={18} color="#00FFA3" />
              <Text style={styles.actionButtonText}>Submit</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('EditGround', { groundId: item._id })}
          >
            <Icon name="create-outline" size={18} color="#00FFA3" />
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDelete(item._id)}
          >
            <Icon name="trash-outline" size={18} color="#FF3B30" />
            <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

  if (loading) {
    return (
      <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Grounds</Text>
          <TouchableOpacity onPress={() => navigation.navigate('CreateGround')}>
            <Icon name="add-circle" size={28} color="#00FFA3" />
          </TouchableOpacity>
        </View>

        {renderVerificationBanner()}

      {grounds.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="football-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No grounds found</Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => navigation.navigate('CreateGround')}
          >
            <Text style={styles.createButtonText}>Create Your First Ground</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={grounds}
          renderItem={renderGroundItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        />
      )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  listContent: {
    padding: 16,
  },
  groundCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  groundImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  groundContent: {
    padding: 16,
  },
  groundHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  groundName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  groundLocation: {
    fontSize: 14,
    color: '#999',
    marginBottom: 4,
  },
  groundPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00FFA3',
    marginBottom: 12,
  },
  groundActions: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
  },
  actionButtonText: {
    fontSize: 14,
    color: '#00FFA3',
    marginLeft: 4,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  deleteButtonText: {
    color: '#FF3B30',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 24,
  },
  createButton: {
    backgroundColor: '#00FFA3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  verificationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(33, 150, 243, 0.3)',
    borderRadius: 8,
    padding: 12,
    margin: 16,
    marginBottom: 8,
  },
  notVerifiedBanner: {
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
    borderColor: 'rgba(33, 150, 243, 0.3)',
  },
  rejectedBanner: {
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
    borderColor: 'rgba(244, 67, 54, 0.3)',
  },
  bannerContent: {
    flex: 1,
    marginLeft: 12,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  bannerText: {
    fontSize: 12,
    color: '#CCCCCC',
    lineHeight: 16,
  },
  verifyButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 8,
  },
  verifyButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});

