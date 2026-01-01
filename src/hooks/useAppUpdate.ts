import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getVersionInfo, openAppStore, VersionInfo } from '../services/versionCheck';

const UPDATE_CHECK_INTERVAL = 60 * 60 * 1000; // 1 hour
const LATER_DISMISS_DURATION = 24 * 60 * 60 * 1000; // 24 hours
const STORAGE_KEY = 'update_dismissed_at';

interface UseAppUpdateReturn {
  showUpdateDialog: boolean;
  versionInfo: VersionInfo | null;
  checkForUpdate: () => Promise<void>;
  handleUpdate: () => Promise<void>;
  handleLater: () => void;
  isLoading: boolean;
}

export const useAppUpdate = (): UseAppUpdateReturn => {
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);
  const [versionInfo, setVersionInfo] = useState<VersionInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const checkForUpdate = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Check if user dismissed the update recently
      const dismissedAt = await AsyncStorage.getItem(STORAGE_KEY);
      if (dismissedAt) {
        const dismissedTime = parseInt(dismissedAt, 10);
        const now = Date.now();
        const timeSinceDismiss = now - dismissedTime;
        
        // If dismissed less than 24 hours ago, don't show again
        if (timeSinceDismiss < LATER_DISMISS_DURATION) {
          setIsLoading(false);
          return;
        }
      }

      const info = await getVersionInfo();
      
      if (info && info.updateRequired) {
        setVersionInfo(info);
        setShowUpdateDialog(true);
      }
    } catch (error) {
      console.error('Error checking for update:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleUpdate = useCallback(async () => {
    if (versionInfo) {
      setShowUpdateDialog(false);
      await openAppStore(versionInfo.updateUrl);
    }
  }, [versionInfo]);

  const handleLater = useCallback(async () => {
    setShowUpdateDialog(false);
    // Store dismissal timestamp
    await AsyncStorage.setItem(STORAGE_KEY, Date.now().toString());
  }, []);

  useEffect(() => {
    // Check for update on mount
    checkForUpdate();

    // Set up interval to check periodically
    const interval = setInterval(() => {
      checkForUpdate();
    }, UPDATE_CHECK_INTERVAL);

    return () => clearInterval(interval);
  }, [checkForUpdate]);

  return {
    showUpdateDialog,
    versionInfo,
    checkForUpdate,
    handleUpdate,
    handleLater,
    isLoading,
  };
};


