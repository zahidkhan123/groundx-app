import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SplashScreen = () => {
  const navigation = useNavigation();

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const onboardingCompleted = await AsyncStorage.getItem(
          'onboardingCompleted',
        );
        const interestsSelected = await AsyncStorage.getItem(
          'interestsSelected',
        );

        // Wait 2.5 seconds for splash animation
        setTimeout(() => {
          if (onboardingCompleted === 'true') {
            // User has completed onboarding before, go to login
            navigation.replace('Login');
          } else {
            // First time user, show onboarding
            navigation.replace('Onboarding');
          }
        }, 2500);
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        // Default to onboarding on error (first time user)
        setTimeout(() => {
          navigation.replace('Onboarding');
        }, 2500);
      }
    };

    checkOnboardingStatus();
  }, [navigation]);

  // To keep the image transparent (no background), ensure the logo image (logo.png)
  // has a transparent background. The Image component itself respects transparency
  // if the PNG is exported with transparency from an editor like Photoshop, Figma, etc.
  // No extra prop is needed for a transparent PNG.
  // If you want to ENSURE zero background on the Image, you can also set no background and
  // check removeClippedSubviews below (though not usually necessary):

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <View style={styles.content}>
        <Image
          source={require('../../assets/images/logo.png')}
          style={styles.logoImage}
          resizeMode="contain"
          // This helps ensure no image background, but PNG itself must be transparent:
          // backgroundColor: 'transparent' (just in case)
        />
        <Text style={styles.tagline}>Book. Play. Enjoy.</Text>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent', // background stays transparent
  },
  content: {
    alignItems: 'center',
  },
  logoImage: {
    width: 200,
    height: 200,
    marginBottom: 16,
    backgroundColor: 'transparent', // ensures view doesn't add color (optional)
  },
  tagline: {
    fontSize: 20,
    color: '#4F9DED',
    fontWeight: '600',
    letterSpacing: 1,
  },
});

export default SplashScreen;
