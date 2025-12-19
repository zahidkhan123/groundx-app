import api from '../services/api';

export interface BuildNewGroundData {
  sportType: string;
  city: string;
  area: string;
  groundType: 'INDOOR' | 'OUTDOOR';
  estimatedSize?: string;
  budgetRange: {
    min: number;
    max: number;
  };
  timeline: 'IMMEDIATE' | '1-3_MONTHS' | '3+_MONTHS';
  location?: {
    lat: number;
    lng: number;
  };
  notes?: string;
}

export interface MaintainGroundData {
  groundId: string;
  serviceCategory: 'TURF_REPAIR' | 'NET_REPLACEMENT' | 'FLOODLIGHT_REPAIR' | 'CLEANING_MAINTENANCE' | 'EQUIPMENT_UPGRADE';
  urgency: 'LOW' | 'MEDIUM' | 'HIGH';
  notes?: string;
}

export interface ServiceRequest {
  _id: string;
  requestType: 'BUILD_NEW_GROUND' | 'MAINTAIN_GROUND';
  requesterId: string;
  roleAtRequest: 'user' | 'ground_owner';
  groundId?: string;
  sportType?: string;
  city?: string;
  area?: string;
  location?: {
    lat: number;
    lng: number;
  };
  groundType?: 'INDOOR' | 'OUTDOOR';
  estimatedSize?: string;
  budgetRange?: {
    min: number;
    max: number;
  };
  timeline?: 'IMMEDIATE' | '1-3_MONTHS' | '3+_MONTHS';
  urgency?: 'LOW' | 'MEDIUM' | 'HIGH';
  serviceCategory?: string;
  notes?: string;
  status: 'NEW' | 'VERIFIED' | 'ASSIGNED' | 'COMPLETED' | 'CANCELLED';
  adminNotes?: string;
  assignedVendors: string[];
  createdAt: string;
  updatedAt: string;
}

export const serviceRequestsAPI = {
  // Create build new ground request
  createBuildNewGroundRequest: async (data: BuildNewGroundData) => {
    const response = await api.post('/service-requests/build-ground', data);
    return response.data;
  },

  // Create maintain ground request
  createMaintainGroundRequest: async (data: MaintainGroundData) => {
    const response = await api.post('/service-requests/maintain-ground', data);
    return response.data;
  },

  // Get my service requests
  getMyServiceRequests: async () => {
    const response = await api.get('/service-requests/my');
    return response.data;
  },
};

