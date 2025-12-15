import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import GradientButton from '../../components/GradientButton';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const sports = [
  { id: 'cricket', name: 'Cricket', icon: 'baseball', emoji: '🏏' },
  { id: 'football', name: 'Football', icon: 'football', emoji: '⚽' },
  { id: 'hockey', name: 'Hockey', icon: 'basketball', emoji: '🏑' },
  { id: 'badminton', name: 'Badminton', icon: 'tennisball', emoji: '🏸' },
  { id: 'table_tennis', name: 'Table Tennis', icon: 'tennisball', emoji: '🏓' },
  { id: 'volleyball', name: 'Volleyball', icon: 'basketball', emoji: '🏐' },
  { id: 'tennis', name: 'Tennis', icon: 'tennisball', emoji: '🎾' },
  { id: 'basketball', name: 'Basketball', icon: 'basketball', emoji: '🏀' },
  { id: 'baseball', name: 'Baseball', icon: 'baseball', emoji: '⚾' },
  { id: 'kabaddi', name: 'Kabaddi', icon: 'accessibility', emoji: '🤼' },
  { id: 'squash', name: 'Squash', icon: 'tennisball', emoji: '🟡' },
  { id: 'golf', name: 'Golf', icon: 'golf', emoji: '⛳' },
  { id: 'rugby', name: 'Rugby', icon: 'american-football', emoji: '🏉' },
  { id: 'athletics', name: 'Athletics', icon: 'walk', emoji: '🏃' },
  { id: 'swimming', name: 'Swimming', icon: 'water', emoji: '🏊' },
  { id: 'handball', name: 'Handball', icon: 'hand-left-outline', emoji: '🤾' },
  { id: 'chess', name: 'Chess', icon: 'chess', emoji: '♟️' },
  { id: 'cycling', name: 'Cycling', icon: 'bicycle', emoji: '🚴' },
  { id: 'boxing', name: 'Boxing', icon: 'fitness', emoji: '🥊' },
];

const SportChip = ({ sport, isSelected, onPress }) => {
  const scaleAnim = React.useRef(
    new Animated.Value(isSelected ? 1.05 : 1),
  ).current;
  const glowAnim = React.useRef(new Animated.Value(isSelected ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: isSelected ? 1.05 : 1,
        useNativeDriver: true,
        friction: 6,
      }),
      Animated.timing(glowAnim, {
        toValue: isSelected ? 1 : 0,
        duration: 250,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isSelected]);

  const glowColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#1a1e23', '#4F9DED'],
  });

  return (
    <Animated.View
      style={[
        styles.chip,
        {
          transform: [{ scale: scaleAnim }],
          shadowColor: isSelected ? '#00CFFF' : 'transparent',
          shadowOpacity: isSelected ? 0.4 : 0,
          shadowRadius: isSelected ? 6 : 0,
          shadowOffset: { width: 0, height: 2 },
          elevation: isSelected ? 6 : 0,
        },
      ]}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        style={[
          styles.chipTouchable,
          {
            backgroundColor: isSelected ? '#0b1f33' : '#1a1e23',
            borderColor: isSelected ? '#00CFFF' : '#2e3540',
            borderWidth: 1.5,
          },
        ]}
      >
        <LinearGradient
          colors={
            isSelected
              ? ['transparent', 'transparent']
              : ['transparent', 'transparent']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.chipInnerGradient}
        >
          <Text style={styles.emoji}>{sport.emoji}</Text>
          <Text
            style={[
              styles.chipText,
              { color: isSelected ? '#FFFFFF' : '#cfd6de' },
            ]}
            numberOfLines={1}
          >
            {sport.name}
          </Text>
          {isSelected && (
            <Icon name="checkmark-circle" size={20} color="#00CFFF" />
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const InterestSelectionScreen = () => {
  const navigation = useNavigation();
  const [selectedSports, setSelectedSports] = useState([]);

  const toggleSport = sportId => {
    setSelectedSports(prev =>
      prev.includes(sportId)
        ? prev.filter(id => id !== sportId)
        : [...prev, sportId],
    );
  };

  const handleContinue = async () => {
    if (selectedSports.length === 0) return;

    try {
      await AsyncStorage.setItem('interestsSelected', 'true');
      await AsyncStorage.setItem(
        'selectedInterests',
        JSON.stringify(selectedSports),
      );
      // Skip location selection, go directly to register
      navigation.replace('Register');
    } catch (error) {
      console.error('Error saving interests:', error);
      navigation.replace('Login');
    }
  };

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.progressIndicator}>
            <View style={styles.progressStep}>
              <View style={styles.progressStepCompleted}>
                <Icon name="checkmark" size={18} color="#000000" />
              </View>
              <Text style={styles.progressStepTextCompleted}>Location</Text>
            </View>
            <View style={styles.progressLine} />
            <View style={styles.progressStep}>
              <View style={styles.progressStepActive} />
              <Text style={styles.progressStepText}>Interests</Text>
            </View>
            <View style={styles.progressLine} />
            <View style={styles.progressStep}>
              <View style={styles.progressStepInactive} />
              <Text style={styles.progressStepTextInactive}>Sign Up</Text>
            </View>
          </View>
          <Text style={styles.title}>What sports interest you?</Text>
          <Text style={styles.subtitle}>
            Select your favorite sports to personalize your experience
          </Text>
        </View>

        <View style={styles.chipsContainer}>
          {sports.map(sport => (
            <SportChip
              key={sport.id}
              sport={sport}
              isSelected={selectedSports.includes(sport.id)}
              onPress={() => toggleSport(sport.id)}
            />
          ))}
        </View>
      </ScrollView>

      <SafeAreaView style={styles.buttonContainer} edges={['bottom']}>
        <GradientButton
          title={
            selectedSports.length > 0
              ? `Continue (${selectedSports.length})`
              : 'Continue'
          }
          onPress={handleContinue}
          disabled={selectedSports.length === 0}
          colors={
            selectedSports.length > 0
              ? ['#4F9DED', '#00CFFF']
              : ['#3b4754', '#2a2d34']
          }
          style={styles.gradientButton}
        />
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  header: {
    marginBottom: 40,
    alignItems: 'flex-start',
  },
  progressIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    width: '100%',
  },
  progressStep: {
    alignItems: 'center',
    flex: 1,
  },
  progressStepActive: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#00CFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  progressStepCompleted: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#00FFA3',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  progressStepInactive: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    marginBottom: 4,
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 8,
    marginBottom: 18,
  },
  progressStepText: {
    fontSize: 10,
    color: '#00CFFF',
    fontWeight: '600',
  },
  progressStepTextCompleted: {
    fontSize: 10,
    color: '#00FFA3',
    fontWeight: '600',
  },
  progressStepTextInactive: {
    fontSize: 10,
    color: '#9cabba',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 40,
  },
  subtitle: {
    fontSize: 16,
    color: '#9cabba',
    textAlign: 'center',
    lineHeight: 24,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  chip: {
    width: (SCREEN_WIDTH - 60) / 2,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  chipTouchable: {
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  chipInnerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  emoji: {
    fontSize: 22,
    marginRight: 10,
  },
  chipText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
  },
  chipTextSelected: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginRight: 8,
    flexShrink: 1,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  gradientButton: {
    width: '100%',
  },
});

export default InterestSelectionScreen;
