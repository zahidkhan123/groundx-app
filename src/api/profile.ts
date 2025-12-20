import { api } from '../services/api';

/**
 * Profile API functions
 */

export interface PlayerProfileData {
  fullName: string;
  gender: 'Male' | 'Female' | 'Other';
  age: number;
  state: string; // Required
  city: string;
  phone: string;
  avatar?: string;
  cnic?: string;
}

export interface GroundOwnerProfileData {
  ownerName: string;
  phone: string;
  cnic: string;
  businessName: string;
  groundName: string;
  groundAddress: string;
  state: string; // Required
  city: string;
  location: {
    lat: number;
    lng: number;
  };
  images: string[];
  description?: string;
  facilities?: string[];
  pricing?: {
    hourly?: number;
    daily?: number;
    weekly?: number;
    monthly?: number;
  };
}

/**
 * Create player profile
 */
export const createPlayerProfile = async (data: PlayerProfileData) => {
  const response = await api.post('/profile/player', data);
  return response.data;
};

/**
 * Update player profile
 */
export const updatePlayerProfile = async (data: Partial<PlayerProfileData>) => {
  const response = await api.put('/profile/player', data);
  return response.data;
};

/**
 * Create ground owner profile
 */
export const createGroundOwnerProfile = async (data: GroundOwnerProfileData) => {
  const response = await api.post('/profile/ground-owner', data);
  return response.data;
};

/**
 * Update ground owner profile
 */
export const updateGroundOwnerProfile = async (data: Partial<GroundOwnerProfileData>) => {
  const response = await api.put('/profile/ground-owner', data);
  return response.data;
};

/**
 * Get my profile
 */
export const getMyProfile = async () => {
  const response = await api.get('/profile/me');
  return response.data;
};

