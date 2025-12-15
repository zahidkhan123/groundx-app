import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import * as packageService from "../services/packageService";
import { Package } from "../services/packageService";

export interface PackagesData {
  packages: Package[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const usePackages = (): PackagesData => {
  const { token } = useAuth();
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMountedRef = useRef(true);
  const fetchingRef = useRef(false);
  const lastTokenRef = useRef<string | null | undefined>(null);

  const fetchPackages = useCallback(async () => {
    // Prevent multiple simultaneous calls
    if (fetchingRef.current) {
      return;
    }

    const currentToken = token;
    fetchingRef.current = true;

    try {
      if (isMountedRef.current) {
      setLoading(true);
      setError(null);
      }
      const data = await packageService.getPackages(currentToken || undefined);
      if (isMountedRef.current) {
      setPackages(data);
      }
    } catch (err: any) {
      if (isMountedRef.current) {
      setError(err.response?.data?.message || "Failed to fetch packages");
      console.error("Error fetching packages:", err);
      }
    } finally {
      fetchingRef.current = false;
      if (isMountedRef.current) {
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
    fetchPackages();
    }

    return () => {
      isMountedRef.current = false;
    };
  }, [token, fetchPackages]);

  return {
    packages,
    loading,
    error,
    refetch: fetchPackages,
  };
};
