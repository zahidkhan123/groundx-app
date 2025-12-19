// path: SportsHub/src/api/reviews.ts
import { api } from '../services/api';

export type ReviewTag = 'pitch' | 'lighting' | 'washrooms' | 'staff' | 'value';
export type ReportReason = 'spam' | 'inappropriate' | 'fake' | 'offensive' | 'other';
export type ReviewSort = 'newest' | 'highest' | 'lowest' | 'mostHelpful';
export type ReviewType = 'user' | 'owner';

export interface Review {
  _id: string;
  groundId: string;
  bookingId: string;
  userId: string;
  reviewType: ReviewType; // 'user' or 'owner'
  rating: number; // 1-5
  comment: string;
  tags: ReviewTag[];
  images: string[];
  isVerified: boolean;
  isFlagged: boolean;
  isDeleted: boolean;
  reports: Array<{
    reporterId: string;
    reason: ReportReason;
    message?: string;
    createdAt: string;
  }>;
  editHistory: Array<{
    previousComment: string;
    editedAt: string;
  }>;
  ownerReply?: {
    message: string;
    createdAt: string;
  };
  sentimentScore?: number;
  helpfulCount: number;
  helpfulUsers: string[];
  createdAt: string;
  updatedAt: string;
  user?: {
    _id: string;
    name: string;
    profileImage?: string;
    isVerified?: boolean;
  };
  ground?: {
    _id: string;
    name: string;
    images: Array<{ url: string; key: string }>;
    location: {
      address: string;
      city: string;
    };
  };
  booking?: {
    _id: string;
    date: string;
    startTime: string;
    endTime: string;
  };
}

export interface CreateReviewData {
  bookingId: string;
  rating: number;
  comment: string;
  tags?: ReviewTag[];
  images?: string[];
  reviewType?: ReviewType; // 'user' or 'owner'
}

export interface UpdateReviewData {
  rating?: number;
  title?: string;
  comment?: string;
  tags?: ReviewTag[];
  images?: string[];
}

export interface ReportReviewData {
  reason: ReportReason;
  message?: string;
}

export interface GetReviewsParams {
  rating?: number;
  verifiedOnly?: boolean;
  tags?: string[];
  hasImages?: boolean;
  sort?: ReviewSort;
  limit?: number;
  offset?: number;
  cursor?: string;
}

export interface ReviewsResponse {
  success: boolean;
  data: Review[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
    nextCursor?: string;
  };
  ratingBreakdown?: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export const reviewsAPI = {
  // Create review
  createReview: async (data: CreateReviewData) => {
    const response = await api.post('/reviews', data);
    return response.data;
  },

  // Update review
  updateReview: async (id: string, data: UpdateReviewData) => {
    const response = await api.put(`/reviews/${id}`, data);
    return response.data;
  },

  // Get review by ID
  getReviewById: async (id: string) => {
    const response = await api.get(`/reviews/${id}`);
    return response.data;
  },

  // Get reviews for a ground
  getGroundReviews: async (groundId: string, params?: GetReviewsParams): Promise<ReviewsResponse> => {
    const response = await api.get(`/grounds/${groundId}/reviews`, {
      params: {
        ...params,
        tags: params?.tags?.join(','), // Convert array to comma-separated string
      },
    });
    return response.data;
  },

  // Get reviews by user
  getUserReviews: async (userId: string, limit?: number, offset?: number) => {
    const response = await api.get(`/users/${userId}/reviews`, {
      params: { limit, offset },
    });
    return response.data;
  },

  // Report review
  reportReview: async (id: string, data: ReportReviewData) => {
    const response = await api.post(`/reviews/${id}/report`, data);
    return response.data;
  },

  // Mark review as helpful
  markHelpful: async (id: string) => {
    const response = await api.post(`/reviews/${id}/helpful`);
    return response.data;
  },

  // Add owner reply
  addOwnerReply: async (id: string, message: string) => {
    const response = await api.post(`/reviews/${id}/reply`, { message });
    return response.data;
  },

  // Delete review
  deleteReview: async (id: string) => {
    const response = await api.delete(`/reviews/${id}`);
    return response.data;
  },

  // Get reviews for a booking
  getBookingReviews: async (bookingId: string) => {
    const response = await api.get(`/bookings/${bookingId}/reviews`);
    return response.data;
  },
};

