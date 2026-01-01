import { getAppConfig } from '../services/appConfig';

export interface PaymentMethod {
  value: string;
  label: string;
}

// Fallback payment methods if backend config is not available
export const DEFAULT_PAYMENT_METHODS: PaymentMethod[] = [
  // { value: 'jazzcash', label: 'JazzCash' },
  // { value: 'easypaisa', label: 'EasyPaisa' },
  // { value: 'card', label: 'Card' },
  { value: 'cash', label: 'Pay at Venue' },
];

// Default WhatsApp number (can be overridden by UI settings)
export const DEFAULT_WHATSAPP_NUMBER = '03069161679';

/**
 * Get payment methods from backend config
 * Falls back to default if config is not available
 */
export const getPaymentMethods = async (): Promise<PaymentMethod[]> => {
  try {
    const config = await getAppConfig();
    if (config.paymentMethods && config.paymentMethods.length > 0) {
      return config.paymentMethods.map((pm) => ({
        value: pm.value,
        label: pm.name,
      }));
    }
  } catch (error) {
    console.warn('Failed to fetch payment methods from config, using defaults:', error);
  }
  return DEFAULT_PAYMENT_METHODS;
};

/**
 * Get WhatsApp number from backend config UI settings
 * Falls back to default if not available
 */
export const getWhatsAppNumber = async (): Promise<string> => {
  try {
    const config = await getAppConfig();
    if (config.uiSettings?.whatsappNumber) {
      return config.uiSettings.whatsappNumber;
    }
  } catch (error) {
    console.warn('Failed to fetch WhatsApp number from config, using default:', error);
  }
  return DEFAULT_WHATSAPP_NUMBER;
};

