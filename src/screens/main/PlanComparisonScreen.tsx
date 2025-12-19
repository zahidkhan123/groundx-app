import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getAllPlans, getMyPlan, selectPlan, Plan } from '../../api/plan';
import LinearGradient from 'react-native-linear-gradient';

export default function PlanComparisonScreen() {
  const navigation = useNavigation();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [currentPlanType, setCurrentPlanType] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [plansData, myPlan] = await Promise.all([getAllPlans(), getMyPlan()]);
      setPlans(plansData);
      setCurrentPlanType(myPlan.plan.planType);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load plans');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = async (planType: string) => {
    if (planType === currentPlanType) {
      Alert.alert('Info', 'This is your current plan');
      return;
    }

    try {
      setSelecting(true);
      const response = await selectPlan(planType as 'BASIC' | 'MEDIUM' | 'ADVANCED');
      
      // Check if payment is required
      if (response.data?.requiresPayment) {
        // Navigate to payment screen with transaction details
        navigation.navigate('Payment' as never, {
          plan: plans.find(p => p.planType === planType),
          transactionId: response.data.transactionId,
          amount: response.data.amount,
          isRenewal: false,
          existingTransaction: response.data.existingTransaction || false,
        } as never);
      } else {
        // FREE plan activated immediately
        Alert.alert('Success', `Plan ${planType} activated successfully`, [
          {
            text: 'OK',
            onPress: () => {
              navigation.goBack();
            },
          },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to select plan');
    } finally {
      setSelecting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00CFFF" />
        <Text style={styles.loadingText}>Loading plans...</Text>
      </View>
    );
  }

  const isMostPopular = (planType: string) => planType === 'MEDIUM';

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Choose Your Plan</Text>

      {plans.map((plan) => {
        const isCurrent = plan.planType === currentPlanType;
        const isPopular = isMostPopular(plan.planType);

        return (
          <View key={plan.planType} style={styles.planCard}>
            {isPopular && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularBadgeText}>Most Popular</Text>
              </View>
            )}

            <LinearGradient
              colors={
                plan.planType === 'BASIC'
                  ? ['#1a1a2e', '#16213e']
                  : plan.planType === 'MEDIUM'
                  ? ['#00CFFF', '#00FFA3']
                  : ['#FFD700', '#FFA500']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.planGradient}
            >
              <Text style={styles.planType}>{plan.planType}</Text>
              <Text style={styles.planPrice}>
                PKR {plan.monthlyFee.toLocaleString()}
                {plan.monthlyFee > 0 && <Text style={styles.planPeriod}>/month</Text>}
              </Text>
            </LinearGradient>

            <View style={styles.planContent}>
              <View style={styles.featureRow}>
                <Text style={styles.featureIcon}>✓</Text>
                <Text style={styles.featureText}>
                  {plan.commissionRate}% commission
                </Text>
              </View>
              <View style={styles.featureRow}>
                <Text style={styles.featureIcon}>✓</Text>
                <Text style={styles.featureText}>
                  Max {plan.maxGrounds} active grounds
                </Text>
              </View>
              <View style={styles.featureRow}>
                <Text style={styles.featureIcon}>✓</Text>
                <Text style={styles.featureText}>
                  {plan.featuredLimit} Featured listings
                </Text>
              </View>
              <View style={styles.featureRow}>
                <Text style={styles.featureIcon}>✓</Text>
                <Text style={styles.featureText}>
                  {plan.sponsoredLimit} Sponsored listings
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.selectButton,
                  isCurrent && styles.currentButton,
                  isPopular && styles.popularButton,
                ]}
                onPress={() => handleSelectPlan(plan.planType)}
                disabled={isCurrent || selecting}
              >
                <Text
                  style={[
                    styles.selectButtonText,
                    isCurrent && styles.currentButtonText,
                    isPopular && styles.popularButtonText,
                  ]}
                >
                  {isCurrent ? 'Current Plan' : 'Select Plan'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a0a0a',
  },
  loadingText: {
    color: '#fff',
    marginTop: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    margin: 20,
  },
  planCard: {
    margin: 16,
    marginBottom: 8,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1a1a2e',
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    zIndex: 1,
  },
  popularBadgeText: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
  },
  planGradient: {
    padding: 24,
    alignItems: 'center',
  },
  planType: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  planPrice: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  planPeriod: {
    fontSize: 16,
    fontWeight: 'normal',
  },
  planContent: {
    padding: 20,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIcon: {
    fontSize: 18,
    color: '#00FFA3',
    marginRight: 12,
  },
  featureText: {
    fontSize: 14,
    color: '#fff',
    flex: 1,
  },
  selectButton: {
    backgroundColor: '#333',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  currentButton: {
    backgroundColor: '#1a3a1a',
  },
  popularButton: {
    backgroundColor: '#00CFFF',
  },
  selectButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  currentButtonText: {
    color: '#00FFA3',
  },
  popularButtonText: {
    color: '#000',
  },
});

