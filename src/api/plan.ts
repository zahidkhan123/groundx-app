import { api } from '../services/api';

/**
 * Plan API functions for Ground Owner Plans
 */

export interface Plan {
  planType: 'BASIC' | 'MEDIUM' | 'ADVANCED';
  monthlyFee: number;
  commissionRate: number;
  maxGrounds: number;
  featuredLimit: number;
  sponsoredLimit: number;
}

export interface PlanUsage {
  activeGrounds: number;
  maxGrounds: number;
  featuredUsed: number;
  featuredLimit: number;
  sponsoredUsed: number;
  sponsoredLimit: number;
}

export interface PlanEarnings {
  totalEarnings: number;
  totalCommission: number;
  netEarnings: number;
}

export interface PlanResponse {
  plan: {
    planType: string;
    monthlyFee: number;
    commissionRate: number;
    expiryDate?: string;
    isActive: boolean;
  };
  usage: PlanUsage;
  earnings: PlanEarnings;
}

/**
 * Get owner's current plan
 */
export const getMyPlan = async (): Promise<PlanResponse> => {
  try {
    const response = await api.get('/plans/my-plan');
    console.log('My Plan API Response:', response.data);
    
    // Check if response indicates error
    if (response.status >= 400) {
      const errorMessage = response.data?.message || 'Failed to get plan';
      throw new Error(errorMessage);
    }
    
    // Handle different response structures
    if (response.data && response.data.success && response.data.data) {
      return response.data.data;
    }
    if (response.data && response.data.plan) {
      return response.data;
    }
    throw new Error(response.data?.message || 'Invalid response format');
  } catch (error: any) {
    console.error('Error fetching my plan:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to load plan';
    throw new Error(errorMessage);
  }
};

/**
 * Get all available plans
 */
export const getAllPlans = async (): Promise<Plan[]> => {
  try {
    const response = await api.get('/plans/all');
    console.log('Plans API Response:', response.data);
    
    // Check if response indicates error
    if (response.status >= 400) {
      const errorMessage = response.data?.message || 'Failed to get plans';
      throw new Error(errorMessage);
    }
    
    // Handle different response structures
    if (response.data && response.data.success && response.data.data) {
      return response.data.data;
    }
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    }
    if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    }
    return [];
  } catch (error: any) {
    console.error('Error fetching plans:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to load plans';
    throw new Error(errorMessage);
  }
};

/**
 * Select/upgrade plan
 * Returns transaction details if payment is required
 */
export const selectPlan = async (
  planType: 'BASIC' | 'MEDIUM' | 'ADVANCED',
  paymentMethod?: string,
  paymentProof?: string
): Promise<any> => {
  try {
    const body: any = { planType };
    if (paymentMethod) body.paymentMethod = paymentMethod;
    if (paymentProof) body.paymentProof = paymentProof;
    
    const response = await api.post('/plans/select', body);
    console.log('Select Plan API Response:', response.data);
    
    // Check if response indicates error
    if (response.status >= 400) {
      const errorMessage = response.data?.message || 'Failed to select plan';
      throw new Error(errorMessage);
    }
    
    return response.data;
  } catch (error: any) {
    console.error('Error selecting plan:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to select plan';
    throw new Error(errorMessage);
  }
};

/**
 * Verify payment and activate plan
 */
export const verifyPayment = async (transactionId: string): Promise<any> => {
  try {
    const response = await api.post('/plans/payment/verify', { transactionId });
    return response.data;
  } catch (error: any) {
    console.error('Error verifying payment:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to verify payment';
    throw new Error(errorMessage);
  }
};

/**
 * Get payment status
 */
export const getPaymentStatus = async (transactionId: string): Promise<any> => {
  try {
    const response = await api.get(`/plans/payment/status/${transactionId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error getting payment status:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to get payment status';
    throw new Error(errorMessage);
  }
};

/**
 * Upload payment proof for manual payment
 */
export const uploadPaymentProof = async (transactionId: string, paymentProof: string): Promise<any> => {
  try {
    const response = await api.post('/plans/payment/upload-proof', {
      transactionId,
      paymentProof,
    });
    return response.data;
  } catch (error: any) {
    console.error('Error uploading payment proof:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to upload payment proof';
    throw new Error(errorMessage);
  }
};

/**
 * Renew plan
 */
export const renewPlan = async (): Promise<any> => {
  const response = await api.post('/plans/renew');
  return response.data;
};

/**
 * Feature a ground
 */
export const featureGround = async (groundId: string): Promise<any> => {
  const response = await api.post('/plans/promotions/feature', { groundId });
  return response.data;
};

/**
 * Sponsor a ground
 */
export const sponsorGround = async (groundId: string): Promise<any> => {
  const response = await api.post('/plans/promotions/sponsor', { groundId });
  return response.data;
};

/**
 * Subscription status interface
 */
export interface SubscriptionStatus {
  isActive: boolean;
  isExpired: boolean;
  isInGracePeriod: boolean;
  gracePeriodEndDate?: string;
  expiryDate?: string;
  daysUntilExpiry?: number;
  daysInGracePeriod?: number;
  plan: {
    planType: string;
    monthlyFee: number;
    commissionRate: number;
    expiryDate?: string;
    isActive: boolean;
    isInGracePeriod?: boolean;
    gracePeriodEndDate?: string;
    cancellationRequestedAt?: string;
    cancellationEffectiveDate?: string;
  } | null;
}

/**
 * Get subscription status
 */
export const getSubscriptionStatus = async (): Promise<SubscriptionStatus> => {
  try {
    const response = await api.get('/plans/subscription/status');
    if (response.data && response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to get subscription status');
  } catch (error: any) {
    console.error('Error getting subscription status:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to get subscription status';
    throw new Error(errorMessage);
  }
};

/**
 * Request subscription cancellation
 */
export const requestCancellation = async (): Promise<any> => {
  try {
    const response = await api.post('/plans/subscription/cancel');
    return response.data;
  } catch (error: any) {
    console.error('Error requesting cancellation:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to request cancellation';
    throw new Error(errorMessage);
  }
};

/**
 * Cancel cancellation request
 */
export const cancelCancellationRequest = async (): Promise<any> => {
  try {
    const response = await api.post('/plans/subscription/cancel-request');
    return response.data;
  } catch (error: any) {
    console.error('Error cancelling cancellation request:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to cancel cancellation request';
    throw new Error(errorMessage);
  }
};

/**
 * Reactivate a deactivated ground
 */
export const reactivateGround = async (groundId: string): Promise<any> => {
  try {
    const response = await api.post('/plans/grounds/reactivate', { groundId });
    return response.data;
  } catch (error: any) {
    console.error('Error reactivating ground:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to reactivate ground';
    throw new Error(errorMessage);
  }
};

/**
 * Get ground deactivation info
 */
export const getGroundDeactivationInfo = async (groundId: string): Promise<any> => {
  try {
    const response = await api.get(`/plans/grounds/${groundId}/deactivation-info`);
    return response.data;
  } catch (error: any) {
    console.error('Error getting ground deactivation info:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to get ground deactivation info';
    throw new Error(errorMessage);
  }
};

