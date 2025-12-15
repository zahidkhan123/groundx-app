import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import * as packageService from "../services/packageService";
import { useCredits } from "../hooks/useCredits";
import { PackagesModal } from "./PackagesModal";

interface AdActionsProps {
  adId: string;
  isBoosted?: boolean;
  isFeatured?: boolean;
  boostExpiry?: string;
  onUpdate?: () => void;
}

export const AdActions: React.FC<AdActionsProps> = ({
  adId,
  isBoosted,
  isFeatured,
  boostExpiry,
  onUpdate,
}) => {
  const { token } = useAuth();
  const { boostCredits, featuredCredits, refetch } = useCredits();
  const [loading, setLoading] = useState<string | null>(null);
  const [showPackages, setShowPackages] = useState(false);

  const handleBoost = async () => {
    if (!token) {
      Alert.alert("Error", "Please login to boost ads");
      return;
    }

    if (boostCredits < 1) {
      Alert.alert(
        "No Boost Credits",
        "You don't have any boost credits. Buy a package to get boost credits.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "View Packages", onPress: () => setShowPackages(true) },
        ]
      );
      return;
    }

    if (isBoosted && boostExpiry) {
      const expiry = new Date(boostExpiry);
      if (expiry > new Date()) {
        Alert.alert("Already Boosted", "This ad is already boosted");
        return;
      }
    }

    try {
      setLoading("boost");
      await packageService.useBoost(token, adId);
      Alert.alert("Success", "Ad boosted successfully for 24 hours!");
      refetch();
      onUpdate?.();
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to boost ad"
      );
    } finally {
      setLoading(null);
    }
  };

  const handleFeature = async () => {
    if (!token) {
      Alert.alert("Error", "Please login to feature ads");
      return;
    }

    if (featuredCredits < 1) {
      Alert.alert(
        "No Featured Credits",
        "You don't have any featured credits. Buy a package to get featured credits.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "View Packages", onPress: () => setShowPackages(true) },
        ]
      );
      return;
    }

    if (isFeatured) {
      Alert.alert("Already Featured", "This ad is already featured");
      return;
    }

    try {
      setLoading("feature");
      await packageService.useFeature(token, adId);
      Alert.alert("Success", "Ad featured successfully!");
      refetch();
      onUpdate?.();
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to feature ad"
      );
    } finally {
      setLoading(null);
    }
  };

  const isBoostActive =
    isBoosted && boostExpiry && new Date(boostExpiry) > new Date();

  return (
    <>
      <View style={styles.container}>
        {isFeatured && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>⭐ Featured</Text>
          </View>
        )}
        {isBoostActive && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>🚀 Boosted</Text>
          </View>
        )}

        <View style={styles.actions}>
          {!isFeatured && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.featureButton,
                loading === "feature" && styles.disabledButton,
              ]}
              onPress={handleFeature}
              disabled={loading === "feature"}
            >
              {loading === "feature" ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Text style={styles.actionIcon}>⭐</Text>
                  <Text style={styles.actionText}>Feature</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {!isBoostActive && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.boostButton,
                loading === "boost" && styles.disabledButton,
              ]}
              onPress={handleBoost}
              disabled={loading === "boost"}
            >
              {loading === "boost" ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Text style={styles.actionIcon}>🚀</Text>
                  <Text style={styles.actionText}>Boost</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>

      <PackagesModal
        visible={showPackages}
        onClose={() => setShowPackages(false)}
        onPurchaseSuccess={() => {
          refetch();
          setShowPackages(false);
        }}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  badge: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  badgeText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 12,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  featureButton: {
    backgroundColor: "#FFD700",
  },
  boostButton: {
    backgroundColor: "#007AFF",
  },
  disabledButton: {
    opacity: 0.6,
  },
  actionIcon: {
    fontSize: 18,
  },
  actionText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
});

