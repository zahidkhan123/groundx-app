import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import * as packageService from "../services/packageService";

export interface CreditsData {
  adsCredits: number;
  featuredCredits: number;
  boostCredits: number;
  freeAdsUsed: number;
  freeAdsRemaining: number;
  freeAdsResetDate: string;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const FREE_ADS_PER_MONTH = 2;

export const useCredits = (): CreditsData => {
  const authContext = useAuth();
  const token = authContext?.token;
  const isMountedRef = useRef(true);
  const fetchingRef = useRef(false);
  const lastTokenRef = useRef<string | null | undefined>(null);
  
  const [credits, setCredits] = useState<{
    adsCredits: number;
    featuredCredits: number;
    boostCredits: number;
    freeAdsUsed: number;
    freeAdsResetDate: string;
  }>({
    adsCredits: 0,
    featuredCredits: 0,
    boostCredits: 0,
    freeAdsUsed: 0,
    freeAdsResetDate: "",
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCredits = useCallback(async (showLoading: boolean = true) => {
    // Prevent multiple simultaneous calls
    if (fetchingRef.current) {
      return;
    }

    const currentToken = token;
    if (!currentToken) {
      if (isMountedRef.current) {
      setLoading(false);
      }
      return;
    }

    fetchingRef.current = true;

    try {
      if (showLoading && isMountedRef.current) {
        setLoading(true);
      }
      if (isMountedRef.current) {
      setError(null);
      }
      
      const creditsData = await packageService.getUserCredits(currentToken);
      
      if (isMountedRef.current) {
        setCredits({
          adsCredits: creditsData?.adsCredits || 0,
          featuredCredits: creditsData?.featuredCredits || 0,
          boostCredits: creditsData?.boostCredits || 0,
          freeAdsUsed: creditsData?.freeAdsUsed || 0,
          freeAdsResetDate: creditsData?.freeAdsResetDate || "",
        });
      }
    } catch (err: any) {
      if (isMountedRef.current) {
      setError(err.response?.data?.message || "Failed to fetch credits");
      console.error("Error fetching credits:", err);
        // Set default values on error
        setCredits({
          adsCredits: 0,
          featuredCredits: 0,
          boostCredits: 0,
          freeAdsUsed: 0,
          freeAdsResetDate: "",
        });
      }
    } finally {
      fetchingRef.current = false;
      if (showLoading && isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [token]);

  useEffect(() => {
    isMountedRef.current = true;
    
    // Only fetch if token has actually changed
    if (token !== lastTokenRef.current && !fetchingRef.current) {
      lastTokenRef.current = token;
      fetchingRef.current = false;
      
      if (token) {
        fetchCredits();
      } else {
        setLoading(false);
      }
    } else if (!token) {
      setLoading(false);
    }

    return () => {
      isMountedRef.current = false;
    };
  }, [token, fetchCredits]);

  const freeAdsRemaining = Math.max(0, FREE_ADS_PER_MONTH - (credits.freeAdsUsed || 0));

  // Always return a complete object with all required properties
  const result: CreditsData = {
    adsCredits: credits.adsCredits || 0,
    featuredCredits: credits.featuredCredits || 0,
    boostCredits: credits.boostCredits || 0,
    freeAdsUsed: credits.freeAdsUsed || 0,
    freeAdsRemaining,
    freeAdsResetDate: credits.freeAdsResetDate || "",
    loading: loading || false,
    error: error || null,
    refetch: () => fetchCredits(false), // Don't show loading spinner on refetch
  };

  return result;
};

