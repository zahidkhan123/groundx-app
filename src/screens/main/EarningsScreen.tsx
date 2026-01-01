import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { getMyPlan, PlanResponse } from '../../api/plan';

// Exact gradient from ProfileScreen
const GRADIENT_COLORS = ['#000000', '#0d0d3a', '#1a1a2e'];

export default function EarningsScreen() {
  const navigation = useNavigation();
  const [planData, setPlanData] = useState<PlanResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEarnings();
  }, []);

  const loadEarnings = async () => {
    try {
      setLoading(true);
      const data = await getMyPlan();
      setPlanData(data);
    } catch (error: any) {
      console.error('Error loading earnings:', error);
      const errorMessage = error.message || error.response?.data?.message || 'Failed to load earnings';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <LinearGradient colors={GRADIENT_COLORS} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
            <Text style={styles.loadingText}>Loading earnings...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (!planData) {
    return (
      <LinearGradient colors={GRADIENT_COLORS} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Earnings</Text>
            <View style={styles.backButton} />
          </View>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Failed to load earnings data</Text>
            <TouchableOpacity
              onPress={loadEarnings}
              style={styles.retryButton}
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const { earnings, plan } = planData;
  
  // Safety checks for missing data
  if (!earnings || !plan) {
    return (
      <LinearGradient colors={GRADIENT_COLORS} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Earnings</Text>
            <View style={styles.backButton} />
          </View>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Earnings data not available</Text>
            <TouchableOpacity
              onPress={loadEarnings}
              style={styles.retryButton}
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const commissionRate = plan.commissionRate || 0;
  const safeEarnings = {
    totalEarnings: earnings.totalEarnings || 0,
    totalCommission: earnings.totalCommission || 0,
    netEarnings: earnings.netEarnings || 0,
  };

  // Calculate potential savings
  const potentialSavings =
    plan.planType === 'BASIC'
      ? safeEarnings.totalCommission * (5 / 15) // Could save 5% by upgrading to MEDIUM
      : plan.planType === 'MEDIUM'
      ? safeEarnings.totalCommission * (10 / 10) // Could save 10% by upgrading to ADVANCED
      : 0;

  return (
    <LinearGradient colors={GRADIENT_COLORS} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Icon name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Earnings</Text>
          <View style={styles.backButton} />
        </View>

        <ScrollView style={styles.scrollView}>
      {/* Earnings Overview */}
      <View style={styles.earningsCard}>
        <Text style={styles.cardTitle}>Earnings Overview</Text>

        <View style={styles.earningsRow}>
          <Text style={styles.earningsLabel}>Gross Earnings</Text>
          <Text style={styles.earningsValue}>
            PKR {safeEarnings.totalEarnings.toLocaleString()}
          </Text>
        </View>

        <View style={styles.earningsRow}>
          <Text style={styles.earningsLabel}>App Commission ({commissionRate}%)</Text>
          <Text style={styles.commissionValue}>
            PKR {safeEarnings.totalCommission.toLocaleString()}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.earningsRow}>
          <View style={styles.netEarningsLabelContainer}>
            <Text style={styles.netEarningsLabel}>Net Payout</Text>
            <Text style={styles.netEarningsSubtext}>
              (Your take-home amount after commission)
            </Text>
          </View>
          <Text style={styles.netEarningsValue}>
            PKR {safeEarnings.netEarnings.toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Savings Insight */}
      {potentialSavings > 0 && (
        <View style={styles.savingsCard}>
          <Text style={styles.savingsTitle}>💡 Upgrade Insight</Text>
          <Text style={styles.savingsText}>
            You could save PKR {potentialSavings.toLocaleString()} by upgrading to a{' '}
            {plan.planType === 'BASIC' ? 'MEDIUM' : 'ADVANCED'} plan!
          </Text>
          <Text style={styles.savingsSubtext}>
            Lower commission rates mean more money in your pocket.
          </Text>
        </View>
      )}

      {/* Commission Info */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>How Commission Works</Text>
        <Text style={styles.infoText}>
          • Commission is calculated as {commissionRate}% of each booking amount
        </Text>
        <Text style={styles.infoText}>
          • Your net payout = Total bookings - Commission
        </Text>
        <Text style={styles.infoText}>
          • Upgrade to ADVANCED plan for 0% commission
        </Text>
      </View>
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
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 12,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#00CFFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
  },
  earningsCard: {
    backgroundColor: '#1a1a2e',
    margin: 20,
    padding: 20,
    borderRadius: 12,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  earningsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  earningsLabel: {
    fontSize: 16,
    color: '#999',
  },
  earningsValue: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  commissionValue: {
    fontSize: 18,
    color: '#FF6B6B',
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#333',
    marginVertical: 16,
  },
  netEarningsLabelContainer: {
    flex: 1,
  },
  netEarningsLabel: {
    fontSize: 18,
    color: '#00FFA3',
    fontWeight: 'bold',
  },
  netEarningsSubtext: {
    fontSize: 12,
    color: 'rgba(0, 255, 163, 0.7)',
    marginTop: 2,
  },
  netEarningsValue: {
    fontSize: 24,
    color: '#00FFA3',
    fontWeight: 'bold',
  },
  savingsCard: {
    backgroundColor: '#1a3a1a',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
  },
  savingsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00FFA3',
    marginBottom: 12,
  },
  savingsText: {
    fontSize: 16,
    color: '#00FFA3',
    marginBottom: 8,
    lineHeight: 24,
  },
  savingsSubtext: {
    fontSize: 14,
    color: '#999',
  },
  infoCard: {
    backgroundColor: '#1a1a2e',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
    lineHeight: 20,
  },
});

