import axios from "axios";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000/api";

export interface Package {
  _id: string;
  packageId: string;
  packageName: string;
  adsCredits: number;
  featuredCredits: number;
  boostCredits: number;
  price: number;
  description?: string;
}

export interface PackagePurchase {
  _id: string;
  userId: string;
  packageId: string;
  packageName: string;
  adsCredits: number;
  featuredCredits: number;
  boostCredits: number;
  price: number;
  paymentType: "cash";
  paymentProof?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
}

export interface UserCredits {
  adsCredits: number;
  featuredCredits: number;
  boostCredits: number;
  freeAdsUsed: number;
  freeAdsResetDate: string;
}

/**
 * Get all active packages (public endpoint)
 */
export const getPackages = async (token?: string): Promise<Package[]> => {
  const headers: any = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await axios.get(`${API_BASE_URL}/packages`, { headers });
  return response.data.data;
};

/**
 * Purchase a package
 */
export const purchasePackage = async (
  token: string,
  packageId: string,
  paymentProof?: string
): Promise<PackagePurchase> => {
  const response = await axios.post(
    `${API_BASE_URL}/packages/purchase`,
    {
      packageId,
      paymentProof,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data.data;
};

/**
 * Get user purchases
 */
export const getUserPurchases = async (
  token: string
): Promise<PackagePurchase[]> => {
  const response = await axios.get(`${API_BASE_URL}/packages/my-purchases`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data.data;
};

/**
 * Get user credits (from profile)
 */
export const getUserCredits = async (token: string): Promise<UserCredits> => {
  const response = await axios.get(`${API_BASE_URL}/auth/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  // Backend returns: { success: true, data: { user: {...} } }
  const user = response.data.data?.user || response.data.data;
  return {
    adsCredits: user?.adsCredits || 0,
    featuredCredits: user?.featuredCredits || 0,
    boostCredits: user?.boostCredits || 0,
    freeAdsUsed: user?.freeAdsUsed || 0,
    freeAdsResetDate: user?.freeAdsResetDate || "",
  };
};

/**
 * Use boost on an ad
 */
export const useBoost = async (
  token: string,
  adId: string
): Promise<any> => {
  const response = await axios.post(
    `${API_BASE_URL}/listings/use-boost/${adId}`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data.data;
};

/**
 * Use featured tag on an ad
 */
export const useFeature = async (
  token: string,
  adId: string
): Promise<any> => {
  const response = await axios.post(
    `${API_BASE_URL}/listings/use-feature/${adId}`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data.data;
};

