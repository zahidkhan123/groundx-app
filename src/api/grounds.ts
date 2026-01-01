// path: Playlio/src/api/grounds.ts
import { api } from '../services/api';

export interface Ground {
  _id: string;
  name: string;
  sportType: string;
  description?: string;
  images: Array<{ url: string; key: string }>;
  location: {
    address: string;
    city: string;
    state?: string;
    country: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  contact: {
    phone: string;
    email?: string;
    whatsapp?: string;
  };
  pricing: {
    basePrice: number;
    currency: string;
    peakHours?: {
      start: string;
      end: string;
      multiplier: number;
    };
    peakHourRules?: Array<{
      start: string;
      end: string;
      adjustmentType: 'fixed' | 'percentage';
      adjustmentValue: number;
    }>;
    peakDayRules?: Array<{
      days: number[];
      adjustmentType: 'fixed' | 'percentage';
      adjustmentValue: number;
    }>;
  };
  availability: {
    daysOfWeek: number[];
    startTime: string;
    endTime: string;
  };
  facilities: string[];
  cancellationPolicy: 'flexible' | 'moderate' | 'strict';
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  ownerId: string;
  averageRating?: number;
  totalReviews?: number;
  createdAt: string;
  updatedAt: string;
}

export interface GroundFilters {
  city?: string;
  sportType?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  search?: string;
  featured?: boolean;
}

export interface CreateGroundData {
  name: string;
  sportType: string;
  description?: string;
  location: {
    address: string;
    city: string;
    state?: string;
    country: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  contact: {
    phone: string;
    email?: string;
    whatsapp?: string;
  };
  pricing: {
    basePrice: number;
    currency: string;
    peakHours?: {
      start: string;
      end: string;
      multiplier: number;
    };
    peakHourRules?: Array<{
      start: string;
      end: string;
      adjustmentType: 'fixed' | 'percentage';
      adjustmentValue: number;
    }>;
    peakDayRules?: Array<{
      days: number[];
      adjustmentType: 'fixed' | 'percentage';
      adjustmentValue: number;
    }>;
  };
  availability: {
    daysOfWeek: number[];
    startTime: string;
    endTime: string;
  };
  facilities?: string[];
  cancellationPolicy?: 'flexible' | 'moderate' | 'strict';
  images?: Array<{ url: string; key: string }>;
  isFeatured?: boolean;
  isSponsored?: boolean;
}

export const groundsAPI = {
  // Get all grounds with filters
  getGrounds: async (filters?: GroundFilters) => {
    const response = await api.get('/grounds', { params: filters });
    return response.data;
  },

  // Get ground by ID
  getGroundById: async (id: string) => {
    const response = await api.get(`/grounds/${id}`);
    return response.data;
  },

  // Create ground (owner only)
  createGround: async (data: CreateGroundData) => {
    const response = await api.post('/grounds', data);
    return response.data;
  },

  // Update ground (owner only)
  updateGround: async (id: string, data: Partial<CreateGroundData>) => {
    const response = await api.put(`/grounds/${id}`, data);
    return response.data;
  },

  // Submit ground for approval (owner only)
  submitGround: async (id: string) => {
    const response = await api.post(`/grounds/${id}/submit`);
    return response.data;
  },

  // Get my grounds (owner only)
  getMyGrounds: async () => {
    const response = await api.get('/grounds/my-grounds');
    return response.data;
  },

  // Get ground availability
  getAvailability: async (id: string, date: string, slotDuration?: string) => {
    const params: any = { date };
    if (slotDuration) {
      params.slotDuration = slotDuration;
    }
    const response = await api.get(`/grounds/${id}/availability`, {
      params,
    });
    return response.data;
  },

  // Set ground location coordinates (owner only)
  setLocation: async (groundId: string, lat: number, lng: number) => {
    const response = await api.post('/grounds/set-location', {
      groundId,
      lat,
      lng,
    });
    return response.data;
  },

  // Peak pricing management
  getPricingRules: async (groundId: string) => {
    const response = await api.get(`/grounds/${groundId}/pricing-rules`);
    return response.data;
  },

  updateBasePrice: async (groundId: string, basePrice: number) => {
    const response = await api.patch(`/grounds/${groundId}/pricing-rules/base-price`, {
      basePrice,
    });
    return response.data;
  },

  addPeakHourRule: async (groundId: string, rule: {
    start: string;
    end: string;
    adjustmentType: 'fixed' | 'percentage';
    adjustmentValue: number;
  }) => {
    const response = await api.post(`/grounds/${groundId}/pricing-rules/peak-hours`, rule);
    return response.data;
  },

  updatePeakHourRule: async (groundId: string, ruleIndex: number, rule: {
    start?: string;
    end?: string;
    adjustmentType?: 'fixed' | 'percentage';
    adjustmentValue?: number;
  }) => {
    const response = await api.patch(`/grounds/${groundId}/pricing-rules/peak-hours/${ruleIndex}`, rule);
    return response.data;
  },

  deletePeakHourRule: async (groundId: string, ruleIndex: number) => {
    const response = await api.delete(`/grounds/${groundId}/pricing-rules/peak-hours/${ruleIndex}`);
    return response.data;
  },

  addPeakDayRule: async (groundId: string, rule: {
    days: number[];
    adjustmentType: 'fixed' | 'percentage';
    adjustmentValue: number;
  }) => {
    const response = await api.post(`/grounds/${groundId}/pricing-rules/peak-days`, rule);
    return response.data;
  },

  updatePeakDayRule: async (groundId: string, ruleIndex: number, rule: {
    days?: number[];
    adjustmentType?: 'fixed' | 'percentage';
    adjustmentValue?: number;
  }) => {
    const response = await api.patch(`/grounds/${groundId}/pricing-rules/peak-days/${ruleIndex}`, rule);
    return response.data;
  },

  deletePeakDayRule: async (groundId: string, ruleIndex: number) => {
    const response = await api.delete(`/grounds/${groundId}/pricing-rules/peak-days/${ruleIndex}`);
    return response.data;
  },

  previewPricing: async (groundId: string, startTime: string, endTime: string, date: string) => {
    const response = await api.post(`/grounds/${groundId}/pricing-rules/preview`, {
      startTime,
      endTime,
      date,
    });
    return response.data;
  },

  // Slot Demand Psychology Layer APIs
  trackSlotViewer: async (groundId: string, date: string, startTime: string, endTime: string, sessionId: string) => {
    const response = await api.post(`/grounds/${groundId}/slots/track-viewer`, {
      date,
      startTime,
      endTime,
      sessionId,
    });
    return response.data;
  },

  removeSlotViewer: async (groundId: string, date: string, startTime: string, endTime: string, sessionId: string) => {
    const response = await api.post(`/grounds/${groundId}/slots/remove-viewer`, {
      date,
      startTime,
      endTime,
      sessionId,
    });
    return response.data;
  },

  createSlotHold: async (groundId: string, date: string, startTime: string, endTime: string) => {
    const response = await api.post(`/grounds/${groundId}/slots/hold`, {
      date,
      startTime,
      endTime,
    });
    return response.data;
  },

  releaseSlotHold: async (groundId: string, date: string, startTime: string, endTime: string) => {
    const response = await api.post(`/grounds/${groundId}/slots/release-hold`, {
      date,
      startTime,
      endTime,
    });
    return response.data;
  },
};

