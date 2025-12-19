import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

export default function TermsConditionsScreen({ navigation }: any) {
  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Terms & Conditions</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          <Text style={styles.title}>Terms & Conditions</Text>
          <Text style={styles.lastUpdated}>Last updated: December 2024</Text>

          <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
          <Text style={styles.text}>
            By accessing and using GroundlyX, you accept and agree to be bound by the terms and provision of this agreement.
          </Text>

          <Text style={styles.sectionTitle}>2. Use License</Text>
          <Text style={styles.text}>
            Permission is granted to temporarily use GroundlyX for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title.
          </Text>

          <Text style={styles.sectionTitle}>3. User Accounts</Text>
          <Text style={styles.text}>
            You are responsible for maintaining the confidentiality of your account and password. You agree to:
          </Text>
          <Text style={styles.bulletPoint}>• Provide accurate and complete information</Text>
          <Text style={styles.bulletPoint}>• Maintain and update your information</Text>
          <Text style={styles.bulletPoint}>• Not share your account credentials</Text>
          <Text style={styles.bulletPoint}>• Notify us immediately of any unauthorized use</Text>

          <Text style={styles.sectionTitle}>4. Bookings and Payments</Text>
          <Text style={styles.text}>
            When making a booking:
          </Text>
          <Text style={styles.bulletPoint}>• You agree to pay all charges associated with your booking</Text>
          <Text style={styles.bulletPoint}>• Cancellation policies apply as stated at the time of booking</Text>
          <Text style={styles.bulletPoint}>• Refunds are subject to the ground owner's policy</Text>

          <Text style={styles.sectionTitle}>5. Ground Listings</Text>
          <Text style={styles.text}>
            Ground owners are responsible for:
          </Text>
          <Text style={styles.bulletPoint}>• Accurate description of their grounds</Text>
          <Text style={styles.bulletPoint}>• Maintaining ground facilities and safety standards</Text>
          <Text style={styles.bulletPoint}>• Honoring confirmed bookings</Text>

          <Text style={styles.sectionTitle}>6. Prohibited Uses</Text>
          <Text style={styles.text}>
            You may not use GroundlyX:
          </Text>
          <Text style={styles.bulletPoint}>• For any unlawful purpose</Text>
          <Text style={styles.bulletPoint}>• To transmit harmful or malicious code</Text>
          <Text style={styles.bulletPoint}>• To impersonate any person or entity</Text>
          <Text style={styles.bulletPoint}>• To interfere with the platform's operation</Text>

          <Text style={styles.sectionTitle}>7. Limitation of Liability</Text>
          <Text style={styles.text}>
            GroundlyX shall not be liable for any indirect, incidental, special, or consequential damages resulting from your use of the platform.
          </Text>

          <Text style={styles.sectionTitle}>8. Changes to Terms</Text>
          <Text style={styles.text}>
            We reserve the right to modify these terms at any time. Your continued use of the platform constitutes acceptance of any changes.
          </Text>

          <Text style={styles.sectionTitle}>9. Contact Information</Text>
          <Text style={styles.text}>
            For questions about these Terms & Conditions, please contact us at support@groundlyx.com
          </Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  lastUpdated: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00FFA3',
    marginTop: 24,
    marginBottom: 12,
  },
  text: {
    fontSize: 16,
    color: '#CCCCCC',
    lineHeight: 24,
    marginBottom: 12,
  },
  bulletPoint: {
    fontSize: 16,
    color: '#CCCCCC',
    lineHeight: 24,
    marginLeft: 16,
    marginBottom: 8,
  },
});

