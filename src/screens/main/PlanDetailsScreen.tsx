import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { RouteProp } from '@react-navigation/native';

type PlanDetailsScreenProps = {
  route: RouteProp<{ params: { planType: 'BASIC' | 'MEDIUM' | 'ADVANCED' } }, 'params'>;
};

export default function PlanDetailsScreen({ route }: PlanDetailsScreenProps) {
  const { planType } = route.params;

  const planDetails = {
    BASIC: {
      title: 'Basic Plan',
      description: 'Perfect for getting started',
      whoItsFor: 'New ground owners just starting out',
      features: [
        '15% commission per booking',
        'Up to 3 active grounds',
        'No monthly fee',
        'Perfect for testing the platform',
      ],
    },
    MEDIUM: {
      title: 'Medium Plan',
      description: 'Most popular choice for growing businesses',
      whoItsFor: 'Established ground owners with multiple locations',
      features: [
        '10% commission per booking',
        'Up to 8 active grounds',
        '2 Featured listings included',
        '2 Sponsored listings included',
        'PKR 4,000/month',
      ],
    },
    ADVANCED: {
      title: 'Advanced Plan',
      description: 'Maximum benefits for serious operators',
      whoItsFor: 'Large ground operators with multiple facilities',
      features: [
        '0% commission - Keep 100% of earnings',
        'Up to 15 active grounds',
        '5 Featured listings included',
        '5 Sponsored listings included',
        'PKR 12,000/month',
      ],
    },
  };

  const details = planDetails[planType];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{details.title}</Text>
        <Text style={styles.description}>{details.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Who it's for</Text>
        <Text style={styles.sectionText}>{details.whoItsFor}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What you get</Text>
        {details.features.map((feature, index) => (
          <View key={index} style={styles.featureItem}>
            <Text style={styles.featureIcon}>✓</Text>
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  section: {
    margin: 20,
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  sectionText: {
    fontSize: 16,
    color: '#999',
    lineHeight: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  featureIcon: {
    fontSize: 18,
    color: '#00FFA3',
    marginRight: 12,
    marginTop: 2,
  },
  featureText: {
    fontSize: 16,
    color: '#fff',
    flex: 1,
    lineHeight: 24,
  },
});

