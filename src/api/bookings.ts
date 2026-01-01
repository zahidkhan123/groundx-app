// path: Playlio/src/api/bookings.ts
import { api } from '../services/api';

export interface Booking {
  _id: string;
  userId: string;
  groundId: {
    _id: string;
    name: string;
  };
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  totalAmount: number;
  status: 'pending_payment' | 'pending_confirmation' | 'confirmed' | 'cancelled' | 'completed' | 'refunded' | 'rejected';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod?: 'jazzcash' | 'easypaisa' | 'card' | 'cash';
  cancellationPolicy: 'flexible' | 'moderate' | 'strict';
  cancellationPolicySnapshot?: {
    type: string;
    flexibleHours?: number;
    moderateHours?: number;
    refundPercentage?: number;
  };
  createdAt: string;
  updatedAt: string;
  attended?: boolean;
  ground?: any;
  user?: any;
}

export interface CreateBookingData {
  groundId: string;
  date: string; // ISO date string
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  paymentMethod?: 'jazzcash' | 'easypaisa' | 'card' | 'cash';
  advanceAmount?: number; // 25% advance for pay at venue
  paymentProof?: string; // URL to payment proof
  paymentProofKey?: string; // S3 key for payment proof
  userNote?: string; // Optional note/reference from user
}

export interface UploadProofData {
  paymentProof: string; // URL
  paymentProofKey: string; // S3 key
  paymentMethod: 'jazzcash' | 'easypaisa' | 'card' | 'cash';
  notes?: string;
}

export const bookingsAPI = {
  // Create booking
  createBooking: async (data: CreateBookingData) => {
    const response = await api.post('/bookings', data);
    return response.data;
  },

  // Get my bookings
  getMyBookings: async (status?: string, type?: 'upcoming' | 'past') => {
    const response = await api.get('/bookings/my', {
      params: { status, type },
    });
    return response.data;
  },

  // Get owner bookings (all bookings across owner's grounds)
  getOwnerBookings: async (status?: string) => {
    const response = await api.get('/bookings/owner', {
      params: { status },
    });
    return response.data;
  },

  // Get booking by ID
  getBookingById: async (id: string) => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  // Upload payment proof
  uploadProof: async (id: string, data: UploadProofData) => {
    const response = await api.post(`/bookings/${id}/upload-proof`, data);
    return response.data;
  },

  // Complete booking (owner only)
  completeBooking: async (id: string) => {
    const response = await api.patch(`/bookings/${id}/complete`);
    return response.data;
  },

  // Mark booking as attended (owner only)
  markAsAttended: async (id: string) => {
    const response = await api.patch(`/bookings/${id}/attended`);
    return response.data;
  },

  // Cancel booking
  cancelBooking: async (id: string) => {
    const response = await api.patch(`/bookings/${id}/cancel`);
    return response.data;
  },

  // Check availability
  checkAvailability: async (
    groundId: string,
    date: string,
    startTime: string,
    endTime: string
  ) => {
    const response = await api.get('/bookings/availability', {
      params: { groundId, date, startTime, endTime },
    });
    return response.data;
  },
};

