import { Platform, Linking } from 'react-native';
import { api } from './api';

// Import DeviceInfo with error handling
let DeviceInfo: any = null;
try {
  const deviceInfoModule = require('react-native-device-info');
  DeviceInfo = deviceInfoModule.default || deviceInfoModule;
} catch (error) {
  console.warn('react-native-device-info not available:', error);
  DeviceInfo = null;
}

export interface VersionInfo {
  currentVersion: string;
  minimumVersion: string;
  latestVersion: string;
  updateRequired: boolean;
  updateUrl?: {
    ios?: string;
    android?: string;
  };
}

/**
 * Get current app version
 */
export const getCurrentVersion = async (): Promise<string> => {
  try {
    if (!DeviceInfo) {
      console.warn('DeviceInfo not available, using default version');
      return '1.0.0';
    }
    const version = DeviceInfo.getVersion();
    return version || '1.0.0';
  } catch (error) {
    console.error('Error getting app version:', error);
    return '1.0.0';
  }
};

/**
 * Compare two version strings
 * Returns: -1 if v1 < v2, 0 if v1 === v2, 1 if v1 > v2
 */
export const compareVersions = (v1: string, v2: string): number => {
  const parts1 = v1.split('.').map(Number);
  const parts2 = v2.split('.').map(Number);
  
  const maxLength = Math.max(parts1.length, parts2.length);
  
  for (let i = 0; i < maxLength; i++) {
    const part1 = parts1[i] || 0;
    const part2 = parts2[i] || 0;
    
    if (part1 < part2) return -1;
    if (part1 > part2) return 1;
  }
  
  return 0;
};

/**
 * Check if update is required by comparing current version with minimum required version
 */
export const isUpdateRequired = (currentVersion: string, minimumVersion: string): boolean => {
  return compareVersions(currentVersion, minimumVersion) < 0;
};

/**
 * Fetch version requirements from API
 * This should return the minimum required version and latest version
 */
export const fetchVersionInfo = async (): Promise<VersionInfo | null> => {
  try {
    // Try to fetch from API endpoint (you may need to create this endpoint)
    try {
      const response = await api.get('/config/app-version');
      
      if (response.data?.success && response.data?.data) {
        const data = response.data.data;
        return {
          minimumVersion: data.minimumVersion || data.minVersion || '1.0.0',
          latestVersion: data.latestVersion || data.currentVersion || '1.0.0',
          updateUrl: data.updateUrl || {},
          currentVersion: '',
          updateRequired: false,
        };
      }
    } catch (apiError: any) {
      // If endpoint doesn't exist (404), fall through to app config check
      if (apiError.response?.status !== 404) {
        console.warn('Error fetching app-version endpoint:', apiError.message);
      }
    }
    
    // Fallback: check from app config UI settings
    try {
      const configResponse = await api.get('/config/app-config');
      if (configResponse.data?.data?.uiSettings) {
        const uiSettings = configResponse.data.data.uiSettings;
        const minVersion = uiSettings.minimumAppVersion || uiSettings.minAppVersion;
        const latestVersion = uiSettings.latestAppVersion || uiSettings.currentAppVersion;
        
        if (minVersion) {
          return {
            minimumVersion: minVersion,
            latestVersion: latestVersion || minVersion,
            updateUrl: uiSettings.updateUrl || {},
            currentVersion: '',
            updateRequired: false,
          };
        }
      }
    } catch (configError: any) {
      console.warn('Error fetching app-config for version info:', configError.message);
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching version info:', error);
    return null;
  }
};

/**
 * Get complete version information including current app version
 */
export const getVersionInfo = async (): Promise<VersionInfo | null> => {
  try {
    const currentVersion = await getCurrentVersion();
    const serverVersionInfo = await fetchVersionInfo();
    
    if (!serverVersionInfo) {
      return null;
    }
    
    const updateRequired = isUpdateRequired(currentVersion, serverVersionInfo.minimumVersion);
    
    return {
      ...serverVersionInfo,
      currentVersion,
      updateRequired,
    };
  } catch (error) {
    console.error('Error getting version info:', error);
    return null;
  }
};

/**
 * Open app store for update
 */
export const openAppStore = async (updateUrl?: { ios?: string; android?: string }): Promise<void> => {
  try {
    let url: string | undefined;
    
    if (Platform.OS === 'ios') {
      url = updateUrl?.ios;
      // If no custom URL provided, construct App Store URL from bundle ID
      if (!url && DeviceInfo) {
        try {
          const bundleId = await DeviceInfo.getBundleId();
          // For iOS, we need the actual App Store ID, not the bundle ID
          // You should set this in your backend config or use a hardcoded App Store URL
          // For now, we'll try to construct a URL (this may not work without the actual App Store ID)
          url = `https://apps.apple.com/app/id${bundleId}`;
        } catch (error) {
          console.error('Error getting bundle ID:', error);
        }
      }
    } else if (Platform.OS === 'android') {
      url = updateUrl?.android;
      // If no custom URL provided, construct Play Store URL from package name
      if (!url && DeviceInfo) {
        try {
          const packageName = await DeviceInfo.getBundleId();
          url = `https://play.google.com/store/apps/details?id=${packageName}`;
        } catch (error) {
          console.error('Error getting package name:', error);
        }
      }
    }
    
    if (url) {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        console.error('Cannot open URL:', url);
        // Fallback: try opening the store app directly
        if (Platform.OS === 'ios') {
          await Linking.openURL('https://apps.apple.com');
        } else {
          await Linking.openURL('https://play.google.com/store');
        }
      }
    } else {
      console.error('No update URL available for platform:', Platform.OS);
      // Fallback: open the store app
      if (Platform.OS === 'ios') {
        await Linking.openURL('https://apps.apple.com');
      } else {
        await Linking.openURL('https://play.google.com/store');
      }
    }
  } catch (error) {
    console.error('Error opening app store:', error);
  }
};

