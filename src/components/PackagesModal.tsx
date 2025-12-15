import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { usePackages } from "../hooks/usePackages";
import { useAuth } from "../context/AuthContext";
import * as packageService from "../services/packageService";
import { useCredits } from "../hooks/useCredits";

interface PackagesModalProps {
  visible: boolean;
  onClose: () => void;
  onPurchaseSuccess?: () => void;
}

export const PackagesModal: React.FC<PackagesModalProps> = ({
  visible,
  onClose,
  onPurchaseSuccess,
}) => {
  const { token } = useAuth();
  const { packages, loading } = usePackages();
  const { refetch: refetchCredits } = useCredits();
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [paymentProof, setPaymentProof] = useState("");
  const [purchasing, setPurchasing] = useState(false);

  const handlePurchase = async () => {
    if (!selectedPackage || !token) {
      Alert.alert("Error", "Please select a package");
      return;
    }

    try {
      setPurchasing(true);
      await packageService.purchasePackage(
        token,
        selectedPackage,
        paymentProof || "Paid to Admin"
      );
      Alert.alert("Success", "Purchase request submitted. Waiting for admin approval.");
      setSelectedPackage(null);
      setPaymentProof("");
      refetchCredits();
      onPurchaseSuccess?.();
      onClose();
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to purchase package"
      );
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Buy Package</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.packagesList}>
            {loading ? (
              <ActivityIndicator size="large" color="#007AFF" />
            ) : (
              packages.map((pkg) => (
                <TouchableOpacity
                  key={pkg._id}
                  style={[
                    styles.packageCard,
                    selectedPackage === pkg.packageId && styles.selectedPackage,
                  ]}
                  onPress={() => setSelectedPackage(pkg.packageId)}
                >
                  <View style={styles.packageHeader}>
                    <Text style={styles.packageName}>{pkg.packageName}</Text>
                    <Text style={styles.packagePrice}>Rs {pkg.price}</Text>
                  </View>
                  {pkg.description && (
                    <Text style={styles.packageDescription}>
                      {pkg.description}
                    </Text>
                  )}
                  <View style={styles.creditsInfo}>
                    {pkg.adsCredits > 0 && (
                      <Text style={styles.creditText}>
                        📝 {pkg.adsCredits} Ads
                      </Text>
                    )}
                    {pkg.featuredCredits > 0 && (
                      <Text style={styles.creditText}>
                        ⭐ {pkg.featuredCredits} Featured
                      </Text>
                    )}
                    {pkg.boostCredits > 0 && (
                      <Text style={styles.creditText}>
                        🚀 {pkg.boostCredits} Boost
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>

          {selectedPackage && (
            <View style={styles.paymentSection}>
              <Text style={styles.paymentLabel}>
                Payment Proof (Optional):
              </Text>
              <TextInput
                style={styles.paymentInput}
                placeholder="Enter payment details or 'Paid to Admin'"
                value={paymentProof}
                onChangeText={setPaymentProof}
                multiline
              />
            </View>
          )}

          <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.purchaseButton,
                (!selectedPackage || purchasing) && styles.disabledButton,
              ]}
              onPress={handlePurchase}
              disabled={!selectedPackage || purchasing}
            >
              {purchasing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.purchaseButtonText}>Purchase</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%",
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
  },
  closeButton: {
    fontSize: 24,
    color: "#666",
  },
  packagesList: {
    maxHeight: 400,
  },
  packageCard: {
    borderWidth: 2,
    borderColor: "#e0e0e0",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  selectedPackage: {
    borderColor: "#007AFF",
    backgroundColor: "#f0f8ff",
  },
  packageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  packageName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
  },
  packagePrice: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#007AFF",
  },
  packageDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  creditsInfo: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  creditText: {
    fontSize: 12,
    color: "#007AFF",
    marginRight: 12,
  },
  paymentSection: {
    marginTop: 20,
    marginBottom: 20,
  },
  paymentLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#000",
  },
  paymentInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: "top",
  },
  footer: {
    marginTop: 20,
  },
  purchaseButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  disabledButton: {
    backgroundColor: "#ccc",
  },
  purchaseButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

