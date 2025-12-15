import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useCredits } from "../hooks/useCredits";

interface FreeAdsBannerProps {
  onPress?: () => void;
}

export const FreeAdsBanner: React.FC<FreeAdsBannerProps> = ({ onPress }) => {
  const { freeAdsRemaining, freeAdsUsed } = useCredits();

  // Only show banner if user has used all free ads
  if (freeAdsRemaining > 0) {
    return null;
  }

  return (
    <TouchableOpacity
      style={styles.banner}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.bannerContent}>
        <Text style={styles.bannerIcon}>⚠️</Text>
        <View style={styles.bannerTextContainer}>
          <Text style={styles.bannerTitle}>
            You've used your free ads this month
          </Text>
          <Text style={styles.bannerSubtitle}>
            Buy a package to continue posting ads
          </Text>
        </View>
        <Text style={styles.bannerArrow}>→</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  banner: {
    backgroundColor: "#ff6b6b",
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ff5252",
  },
  bannerContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  bannerIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  bannerTextContainer: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: "#fff",
    opacity: 0.9,
  },
  bannerArrow: {
    fontSize: 20,
    color: "#fff",
    marginLeft: 8,
  },
});

