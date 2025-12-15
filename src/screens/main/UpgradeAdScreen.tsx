import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { useCredits } from "../../hooks/useCredits";
import * as packageService from "../../services/packageService";
import { api } from "../../services/api";

export default function UpgradeAdScreen({ route, navigation }: any) {
  const { adId } = route.params;
  const { token } = useAuth();
  const { featuredCredits, boostCredits, refetch } = useCredits();
  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);

  useEffect(() => {
    loadListing();
  }, [adId]);

  const loadListing = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/listings/${adId}`);
      if (response.data.success) {
        setListing(response.data.data);
      } else {
        throw new Error(response.data.message || "Failed to load ad");
      }
    } catch (error: any) {
      Alert.alert("Error", error.response?.data?.message || "Failed to load ad");
      navigation.goBack();
    } finally {
      setLoading(false);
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
        "You don't have featured credits. Buy a package first.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "View Packages",
            onPress: () => navigation.navigate("Packages"),
          },
        ]
      );
      return;
    }

    if (listing?.isFeatured) {
      Alert.alert("Already Featured", "This ad is already featured");
      return;
    }

    try {
      setUpgrading("feature");
      await packageService.useFeature(token, adId);
      Alert.alert("Success", "Ad featured successfully!");
      refetch();
      loadListing();
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to feature ad"
      );
    } finally {
      setUpgrading(null);
    }
  };

  const handleBoost = async () => {
    if (!token) {
      Alert.alert("Error", "Please login to boost ads");
      return;
    }

    if (boostCredits < 1) {
      Alert.alert(
        "No Boost Credits",
        "You don't have boost credits. Buy a package first.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "View Packages",
            onPress: () => navigation.navigate("Packages"),
          },
        ]
      );
      return;
    }

    const isBoostActive =
      listing?.isBoosted &&
      listing?.boostExpiry &&
      new Date(listing.boostExpiry) > new Date();

    if (isBoostActive) {
      Alert.alert("Already Boosted", "This ad is already boosted");
      return;
    }

    try {
      setUpgrading("boost");
      await packageService.useBoost(token, adId);
      Alert.alert("Success", "Ad boosted successfully for 24 hours!");
      refetch();
      loadListing();
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to boost ad"
      );
    } finally {
      setUpgrading(null);
    }
  };

  const isBoostActive =
    listing?.isBoosted &&
    listing?.boostExpiry &&
    new Date(listing.boostExpiry) > new Date();

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading ad...</Text>
      </View>
    );
  }

  if (!listing) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Ad not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Upgrade Your Ad</Text>
          <Text style={styles.adTitle}>{listing.title}</Text>
        </View>

        {/* Current Status */}
        <View style={styles.statusContainer}>
          <View style={styles.statusCard}>
            <Text style={styles.statusTitle}>⭐ Featured Status</Text>
            {listing.isFeatured ? (
              <View style={styles.statusBadge}>
                <Text style={styles.statusBadgeText}>Featured</Text>
              </View>
            ) : (
              <Text style={styles.statusText}>Not Featured</Text>
            )}
            <Text style={styles.statusDescription}>
              Featured ads appear at the top of listings for maximum visibility.
            </Text>
          </View>

          <View style={styles.statusCard}>
            <Text style={styles.statusTitle}>🚀 Boost Status</Text>
            {isBoostActive ? (
              <View style={styles.statusBadge}>
                <Text style={styles.statusBadgeText}>Boosted</Text>
              </View>
            ) : (
              <Text style={styles.statusText}>Not Boosted</Text>
            )}
            <Text style={styles.statusDescription}>
              {isBoostActive
                ? `Expires: ${new Date(listing.boostExpiry).toLocaleString()}`
                : "Boost your ad to the top for 24 hours."}
            </Text>
          </View>
        </View>

        {/* Upgrade Options */}
        <View style={styles.optionsContainer}>
          {/* Feature Option */}
          <View style={styles.optionCard}>
            <View style={styles.optionHeader}>
              <Text style={styles.optionIcon}>⭐</Text>
              <Text style={styles.optionTitle}>Feature Ad</Text>
            </View>
            <Text style={styles.optionDescription}>
              Make your ad appear at the top of listings
            </Text>

            <View style={styles.optionBenefits}>
              <Text style={styles.benefitItem}>✓ Permanent featured placement</Text>
              <Text style={styles.benefitItem}>✓ Maximum visibility</Text>
              <Text style={styles.benefitItem}>✓ Increases engagement</Text>
            </View>

            <View style={styles.creditsInfo}>
              <Text style={styles.creditsText}>
                Your Credits: {featuredCredits}
              </Text>
              {featuredCredits < 1 && (
                <TouchableOpacity
                  onPress={() => navigation.navigate("Packages")}
                >
                  <Text style={styles.buyLink}>Buy Featured Credits</Text>
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.upgradeButton,
                styles.featureButton,
                (listing.isFeatured || featuredCredits < 1) &&
                  styles.disabledButton,
              ]}
              onPress={handleFeature}
              disabled={listing.isFeatured || featuredCredits < 1 || upgrading === "feature"}
            >
              {listing.isFeatured ? (
                <Text style={styles.upgradeButtonText}>Already Featured</Text>
              ) : upgrading === "feature" ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.upgradeButtonText}>Feature This Ad</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Boost Option */}
          <View style={styles.optionCard}>
            <View style={styles.optionHeader}>
              <Text style={styles.optionIcon}>🚀</Text>
              <Text style={styles.optionTitle}>Boost Ad</Text>
            </View>
            <Text style={styles.optionDescription}>
              Push your ad to the top for 24 hours
            </Text>

            <View style={styles.optionBenefits}>
              <Text style={styles.benefitItem}>✓ 24-hour boost period</Text>
              <Text style={styles.benefitItem}>✓ Perfect for new listings</Text>
              <Text style={styles.benefitItem}>✓ Increases views</Text>
            </View>

            <View style={styles.creditsInfo}>
              <Text style={styles.creditsText}>
                Your Credits: {boostCredits}
              </Text>
              {boostCredits < 1 && (
                <TouchableOpacity
                  onPress={() => navigation.navigate("Packages")}
                >
                  <Text style={styles.buyLink}>Buy Boost Credits</Text>
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.upgradeButton,
                styles.boostButton,
                (isBoostActive || boostCredits < 1) && styles.disabledButton,
              ]}
              onPress={handleBoost}
              disabled={isBoostActive || boostCredits < 1 || upgrading === "boost"}
            >
              {isBoostActive ? (
                <Text style={styles.upgradeButtonText}>Already Boosted</Text>
              ) : upgrading === "boost" ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.upgradeButtonText}>Boost This Ad</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
  loadingText: {
    color: "#fff",
    marginTop: 12,
  },
  errorText: {
    color: "#fff",
    fontSize: 18,
    marginBottom: 20,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  backButton: {
    marginBottom: 20,
  },
  backButtonText: {
    color: "#007AFF",
    fontSize: 16,
  },
  header: {
    marginBottom: 24,
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 8,
  },
  adTitle: {
    fontSize: 18,
    color: "#999",
    textAlign: "center",
  },
  statusContainer: {
    gap: 16,
    marginBottom: 24,
  },
  statusCard: {
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#333",
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 8,
  },
  statusBadge: {
    backgroundColor: "#10b981",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  statusBadgeText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  statusText: {
    color: "#999",
    marginBottom: 8,
  },
  statusDescription: {
    fontSize: 14,
    color: "#999",
  },
  optionsContainer: {
    gap: 20,
  },
  optionCard: {
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: "#333",
  },
  optionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  optionIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  optionTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  optionDescription: {
    fontSize: 16,
    color: "#999",
    marginBottom: 16,
  },
  optionBenefits: {
    marginBottom: 16,
    gap: 8,
  },
  benefitItem: {
    fontSize: 14,
    color: "#999",
  },
  creditsInfo: {
    alignItems: "center",
    marginBottom: 16,
  },
  creditsText: {
    fontSize: 14,
    color: "#999",
    marginBottom: 8,
  },
  buyLink: {
    color: "#007AFF",
    fontSize: 14,
    textDecorationLine: "underline",
  },
  upgradeButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  featureButton: {
    backgroundColor: "#fbbf24",
  },
  boostButton: {
    backgroundColor: "#a855f7",
  },
  disabledButton: {
    backgroundColor: "#333",
    opacity: 0.5,
  },
  upgradeButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});

