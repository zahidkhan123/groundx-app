import { api } from '../services/api';
import { Platform } from 'react-native';

export interface FeedbackData {
  rating: number;
  tags: string[];
  message?: string;
  featureRequest?: string;
  allowContact: boolean;
  platform: 'android' | 'ios' | 'web';
  appVersion: string;
}

export const feedbackAPI = {
  submitFeedback: async (data: FeedbackData) => {
    const response = await api.post('/', data);
    return response.data;
  },
};

export const getPlatform = (): 'android' | 'ios' | 'web' => {
  return Platform.OS === 'android' ? 'android' : Platform.OS === 'ios' ? 'ios' : 'web';
};

export const getAppVersion = async (): Promise<string> => {
  // Return a default version - can be enhanced with actual version detection
  return '1.0.0';
};

