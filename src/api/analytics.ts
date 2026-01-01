import { api } from '../services/api';

/**
 * Analytics API functions for Ground Owners
 */

export interface Earnings {
  today: number;
  week: number;
  month: number;
  weekOverWeekChange: number;
}

export interface BookingSummary {
  total: number;
  upcoming: number;
  completed: number;
  cancelled: number;
}

export interface SlotUtilization {
  totalSlots: number;
  bookedSlots: number;
  utilizationPercentage: number;
  peakSlotLabel: 'Morning' | 'Evening' | 'Night';
}

export interface PayoutSummary {
  grossBookingAmount: number;
  platformCommission: number;
  netPayout: number;
  pendingPayoutAmount: number;
  nextPayoutDate: string | null;
}

export interface RatingSnapshot {
  averageRating: number;
  totalReviews: number;
  latestReviews: Array<{
    rating: number;
    comment: string;
  }>;
}

export interface AnalyticsOverview {
  earnings: Earnings;
  bookingSummary: BookingSummary;
  slotUtilization: SlotUtilization;
  payoutSummary: PayoutSummary;
  ratingSnapshot: RatingSnapshot;
}

/**
 * Get analytics overview for ground owner
 */
export const getAnalyticsOverview = async (): Promise<AnalyticsOverview> => {
  try {
    const response = await api.get('/owner/analytics/overview');
    
    if (response.status >= 400) {
      const errorMessage = response.data?.message || 'Failed to get analytics';
      throw new Error(errorMessage);
    }
    
    if (response.data && response.data.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Invalid response format');
  } catch (error: any) {
    console.error('Error fetching analytics:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to load analytics';
    throw new Error(errorMessage);
  }
};

