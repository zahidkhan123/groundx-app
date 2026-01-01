// path: mobile/src/api/homepage.ts
import { api } from '../services/api';
import { Ground } from './grounds';

export interface Banner {
  _id: string;
  imageKey?: string; // S3 key/path (preferred)
  image: string; // Legacy field for backward compatibility
  title?: string; // Optional title
  type: 'featured_ground' | 'sponsored_ground' | 'promo_banner' | 'deal';
  groundId?: string;
  ground?: {
    _id: string;
    name: string;
    sportType: string;
    pricing: {
      basePrice: number;
      currency: string;
    };
    images?: Array<{ url: string; key: string }>;
    location?: {
      address: string;
      city: string;
      state?: string;
      country: string;
    };
    averageRating?: number;
    totalReviews?: number;
  };
  order: number;
  isActive: boolean;
  clicks: number;
  views: number;
}

export interface NearbyGroundsParams {
  lat: number;
  lng: number;
  radius?: number;
  sport?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  amenities?: string[];
  page?: number;
  limit?: number;
  search?: string;
}

export interface GroundWithDistance extends Ground {
  distanceMeters?: number;
  distanceKilometers?: number;
}

export const homepageAPI = {
  // Get banners
  getBanners: async (): Promise<{ success: boolean; data: Banner[] }> => {
    const response = await api.get('/banners');
    return response.data;
  },

  // Track banner view
  trackBannerView: async (bannerId: string): Promise<void> => {
    await api.post(`/banners/${bannerId}/track-view`);
  },

  // Track banner click
  trackBannerClick: async (bannerId: string): Promise<void> => {
    await api.post(`/banners/${bannerId}/track-click`);
  },

  // Get nearby grounds
  getNearbyGrounds: async (
    params: NearbyGroundsParams
  ): Promise<{
    success: boolean;
    data: GroundWithDistance[];
    pagination: { total: number; page: number; limit: number };
  }> => {
    const response = await api.post('/grounds/nearby', params);
    return response.data;
  },

  // Get featured grounds
  getFeaturedGrounds: async (
    limit: number = 10
  ): Promise<{ success: boolean; data: Ground[] }> => {
    const response = await api.get('/grounds/featured', {
      params: { limit },
    });
    return response.data;
  },

  // Get all grounds with filters
  getAllGrounds: async (params?: {
    page?: number;
    limit?: number;
    sort?: 'recommended' | 'rating' | 'price_asc' | 'price_desc' | 'distance';
    lat?: number;
    lng?: number;
    city?: string;
    sport?: string;
    minPrice?: number;
    maxPrice?: number;
    amenities?: string[];
    search?: string;
    featured?: boolean;
  }): Promise<{
    success: boolean;
    data: GroundWithDistance[];
    pagination: { total: number; page: number; limit: number };
  }> => {
    const response = await api.get('/grounds/list', { params });
    return response.data;
  },

  // Track ground view
  trackGroundView: async (groundId: string): Promise<void> => {
    await api.post(`/grounds/${groundId}/view`);
  },

  // Track ground click
  trackGroundClick: async (groundId: string): Promise<void> => {
    await api.post(`/grounds/${groundId}/click`);
  },
};

