import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';

const CACHE_KEY = 'app_config';
const CACHE_TIMESTAMP_KEY = 'app_config_timestamp';
const CACHE_DURATION = 12 * 60 * 60 * 1000; // 12 hours in milliseconds

export interface AppConfig {
  sports: Array<{ _id: string; name: string }>;
  states: Array<{
    _id: string;
    name: string;
    cities: Array<{ _id: string; name: string }>;
  }>;
  facilities: Array<{ _id: string; name: string }>;
  groundTypes: Array<{ _id: string; name: string }>;
  paymentMethods: Array<{ _id: string; name: string; value: string }>;
  uiSettings?: {
    logoBlinking?: 'heartbeat' | 'blink' | 'none';
    whatsappNumber?: string;
    [key: string]: any;
  };
  lastUpdated: string;
}

/**
 * Get cached app config
 */
const getCachedConfig = async (): Promise<AppConfig | null> => {
  try {
    const [cachedData, timestampStr] = await Promise.all([
      AsyncStorage.getItem(CACHE_KEY),
      AsyncStorage.getItem(CACHE_TIMESTAMP_KEY),
    ]);

    if (!cachedData || !timestampStr) {
      return null;
    }

    const timestamp = parseInt(timestampStr, 10);
    const now = Date.now();

    // Check if cache is still valid (less than 12 hours old)
    if (now - timestamp < CACHE_DURATION) {
      return JSON.parse(cachedData);
    }

    // Cache expired
    return null;
  } catch (error) {
    console.error('Error reading cached config:', error);
    return null;
  }
};

/**
 * Save app config to cache
 */
const saveCachedConfig = async (config: AppConfig): Promise<void> => {
  try {
    await Promise.all([
      AsyncStorage.setItem(CACHE_KEY, JSON.stringify(config)),
      AsyncStorage.setItem(CACHE_TIMESTAMP_KEY, Date.now().toString()),
    ]);
  } catch (error) {
    console.error('Error saving cached config:', error);
  }
};

/**
 * Fetch app config from API
 */
const fetchAppConfig = async (): Promise<AppConfig> => {
  try {
    const response = await api.get('/config/app-config');
    
    // Check if response has the expected structure
    if (!response.data) {
      console.error('No response data received');
      throw new Error('No response data received');
    }
    
    // Handle both direct data and wrapped response formats
    let config: AppConfig;
    
    if (response.data.success && response.data.data) {
      // Standard format: { success: true, data: {...} }
      config = response.data.data;
    } else if (response.data.sports || response.data.states) {
      // Direct format: { sports: [...], states: [...], ... }
      config = response.data;
    } else {
      // Unknown format
      console.error('Invalid response format. Response:', JSON.stringify(response.data, null, 2));
      throw new Error('Invalid response format');
    }
    
    // Ensure uiSettings exists (can be empty object)
    if (!config.uiSettings) {
      config.uiSettings = {};
    }
    
    // Ensure all required fields exist with defaults
    if (!config.sports) config.sports = [];
    if (!config.states) config.states = [];
    if (!config.facilities) config.facilities = [];
    if (!config.groundTypes) config.groundTypes = [];
    if (!config.paymentMethods) config.paymentMethods = [];
    if (!config.lastUpdated) config.lastUpdated = new Date().toISOString();
    
    return config;
  } catch (error: any) {
    console.error('Error fetching app config:', error);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    throw new Error(error.response?.data?.message || error.message || 'Failed to fetch app config');
  }
};

/**
 * Get app configuration with caching
 * - Returns cached data if available and fresh (< 12 hours)
 * - Otherwise fetches from API and updates cache
 * - Falls back to cache if API fails
 */
export const getAppConfig = async (): Promise<AppConfig> => {
  // Try to get cached config first
  const cachedConfig = await getCachedConfig();
  
  if (cachedConfig) {
    // Cache is valid, return it
    // Optionally fetch in background to update cache
    fetchAppConfig()
      .then((freshConfig) => {
        saveCachedConfig(freshConfig);
      })
      .catch((error) => {
        console.warn('Background config fetch failed, using cache:', error);
      });
    
    return cachedConfig;
  }

  // Cache expired or doesn't exist, fetch from API
  try {
    const freshConfig = await fetchAppConfig();
    await saveCachedConfig(freshConfig);
    return freshConfig;
  } catch (error) {
    // API failed, try to use stale cache as fallback
    const staleCache = await getCachedConfig();
    if (staleCache) {
      console.warn('Using stale cache due to API failure');
      return staleCache;
    }
    // No cache available, throw error
    throw error;
  }
};

/**
 * Clear app config cache (useful for testing or forced refresh)
 */
export const clearAppConfigCache = async (): Promise<void> => {
  try {
    await Promise.all([
      AsyncStorage.removeItem(CACHE_KEY),
      AsyncStorage.removeItem(CACHE_TIMESTAMP_KEY),
    ]);
  } catch (error) {
    console.error('Error clearing config cache:', error);
  }
};

/**
 * Force refresh app config (bypass cache)
 */
export const refreshAppConfig = async (): Promise<AppConfig> => {
  await clearAppConfigCache();
  return getAppConfig();
};

