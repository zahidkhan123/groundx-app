import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useCredits } from "../hooks/useCredits";

export const CreditsDisplay: React.FC = () => {
  const {
    adsCredits,
    featuredCredits,
    boostCredits,
    freeAdsRemaining,
    freeAdsUsed,
  } = useCredits();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Credits</Text>
      <View style={styles.creditsGrid}>
        <View style={styles.creditCard}>
          <Text style={styles.creditIcon}>🆓</Text>
          <Text style={styles.creditLabel}>Free Ads</Text>
          <Text style={styles.creditValue}>
            {freeAdsRemaining} / 2 remaining
          </Text>
        </View>
        <View style={styles.creditCard}>
          <Text style={styles.creditIcon}>📝</Text>
          <Text style={styles.creditLabel}>Ad Credits</Text>
          <Text style={styles.creditValue}>{adsCredits}</Text>
        </View>
        <View style={styles.creditCard}>
          <Text style={styles.creditIcon}>⭐</Text>
          <Text style={styles.creditLabel}>Featured</Text>
          <Text style={styles.creditValue}>{featuredCredits}</Text>
        </View>
        <View style={styles.creditCard}>
          <Text style={styles.creditIcon}>🚀</Text>
          <Text style={styles.creditLabel}>Boost</Text>
          <Text style={styles.creditValue}>{boostCredits}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    marginVertical: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#000",
  },
  creditsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  creditCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    alignItems: "center",
  },
  creditIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  creditLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  creditValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#007AFF",
  },
});

