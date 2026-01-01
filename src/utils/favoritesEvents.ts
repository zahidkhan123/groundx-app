// Event system for favorites changes
import { DeviceEventEmitter } from 'react-native';

export const FAVORITES_CHANGED_EVENT = 'favorites-changed';

export const favoritesEvents = {
  // Emit event when favorites change
  emitChanged: (groundId: string, isFavorite: boolean) => {
    DeviceEventEmitter.emit(FAVORITES_CHANGED_EVENT, { groundId, isFavorite });
  },
  
  // Listen for favorites changes
  addListener: (callback: (data: { groundId: string; isFavorite: boolean }) => void) => {
    return DeviceEventEmitter.addListener(FAVORITES_CHANGED_EVENT, callback);
  },
  
  // Remove listener
  removeListener: (subscription: any) => {
    subscription.remove();
  },
};

