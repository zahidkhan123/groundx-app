import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface ServicesHomeScreenProps {
  navigation: any;
}

const ServicesHomeScreen: React.FC<ServicesHomeScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const isGroundOwner = user?.role === 'ground_owner';

  const serviceCards = [
    {
      id: 'build-new-ground',
      icon: 'construct-outline',
      title: 'Build a New Ground',
      description: 'Request professional services to build a new sports ground',
      onPress: () => navigation.navigate('BuildNewGroundFlow'),
      available: true,
    },
    ...(isGroundOwner
      ? [
          {
            id: 'maintain-ground',
            icon: 'build-outline',
            title: 'Maintain Existing Ground',
            description: 'Request maintenance services for your existing grounds',
            onPress: () => navigation.navigate('MaintainGroundFlow'),
            available: true,
          },
        ]
      : []),
  ];

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      {/* <SafeAreaView style={styles.safeArea} edges={['top']}> */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Services</Text>
          <Text style={styles.headerSubtitle}>
            Request professional ground services
          </Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {serviceCards.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={styles.serviceCard}
              onPress={card.onPress}
              activeOpacity={0.8}
            >
              <View style={styles.cardContent}>
                <View style={styles.iconContainer}>
                  <Ionicons name={card.icon} size={40} color="#00ff7f" />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.cardTitle}>{card.title}</Text>
                  <Text style={styles.cardDescription}>{card.description}</Text>
                </View>
                <View style={styles.ctaContainer}>
                  <Text style={styles.ctaText}>Request Service</Text>
                  <Ionicons name="chevron-forward" size={20} color="#00ff7f" />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      {/* </SafeAreaView> */}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#999',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  serviceCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 127, 0.2)',
    overflow: 'hidden',
  },
  cardContent: {
    padding: 20,
  },
  iconContainer: {
    marginBottom: 16,
  },
  textContainer: {
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#999',
    lineHeight: 20,
  },
  ctaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 255, 127, 0.1)',
  },
  ctaText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00ff7f',
  },
});

export default ServicesHomeScreen;

