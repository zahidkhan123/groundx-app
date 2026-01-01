// import React, { useEffect } from 'react';
// import { View, Text, StyleSheet, Image } from 'react-native';
// import LinearGradient from 'react-native-linear-gradient';
// import { useNavigation } from '@react-navigation/native';
// import { useAuth } from '../../context/AuthContext';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// const SplashScreen = () => {
//   const navigation = useNavigation();
//   const { isAuthenticated, user } = useAuth();

//   useEffect(() => {
//     const checkOnboardingStatus = async () => {
//       try {
//         // If user is authenticated but not verified, don't navigate from Splash
//         // RootNavigator will handle navigation to OTP screen
//         if (isAuthenticated && user) {
//           const isLocalProvider = user.provider === 'local' || !user.provider;
//           const isUnverified = user.isVerified === false;
          
//           if (isLocalProvider && isUnverified) {
//             // User needs OTP verification - RootNavigator will navigate
//             // Don't navigate to Login here
//             return;
//           }
//         }

//         const onboardingCompleted = await AsyncStorage.getItem(
//           'onboardingCompleted',
//         );
//         const interestsSelected = await AsyncStorage.getItem(
//           'interestsSelected',
//         );

//         // Wait 2.5 seconds for splash animation
//         setTimeout(() => {
//           if (onboardingCompleted === 'true') {
//             // User has completed onboarding before, go to login
//             navigation.replace('Login');
//           } else {
//             // First time user, show onboarding
//             navigation.replace('Onboarding');
//           }
//         }, 2500);
//       } catch (error) {
//         console.error('Error checking onboarding status:', error);
//         // Default to onboarding on error (first time user)
//         setTimeout(() => {
//           navigation.replace('Onboarding');
//         }, 2500);
//       }
//     };

//     checkOnboardingStatus();
//   }, [navigation, isAuthenticated, user]);

//   // To keep the image transparent (no background), ensure the logo image (logo.png)
//   // has a transparent background. The Image component itself respects transparency
//   // if the PNG is exported with transparency from an editor like Photoshop, Figma, etc.
//   // No extra prop is needed for a transparent PNG.
//   // If you want to ENSURE zero background on the Image, you can also set no background and
//   // check removeClippedSubviews below (though not usually necessary):

//   return (
//     <LinearGradient
//       colors={['#000000', '#0d0d3a', '#1a1a2e']}
//       style={styles.container}
//     >
//       <View style={styles.content}>
//         <Image
//           source={require('../../assets/images/logo.png')}
//           style={styles.logoImage}
//           resizeMode="contain"
//           // This helps ensure no image background, but PNG itself must be transparent:
//           // backgroundColor: 'transparent' (just in case)
//         />
//         {/* <Text style={styles.tagline}>Book. Play. Enjoy.</Text> */}
//       </View>
//     </LinearGradient>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: 'transparent', // background stays transparent
//   },
//   content: {
//     alignItems: 'center',
//   },
//   logoImage: {
//     width: 200,
//     height: 200,
//     marginBottom: 16,
//     backgroundColor: 'transparent', // ensures view doesn't add color (optional)
//   },
//   tagline: {
//     fontSize: 20,
//     color: '#4F9DED',
//     fontWeight: '600',
//     letterSpacing: 1,
//   },
// });

// export default SplashScreen;

// STRICT PHASE SEPARATION
// Phase 1: BALLS ONLY (0-2s)
// Phase 2: TEXT ONLY (2-4s) - NO balls, NO letter "o"
// Phase 3: BALL AS "O" (4-5.5s)

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, Animated } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Ball assets - using first 4 for cricket, football, basketball, tennis
const BALL_ASSETS = [
  require('../../assets/images/final1.png'), // Cricket ball
  require('../../assets/images/final2.png'), // Football
  require('../../assets/images/final3.png'), // Basketball
  require('../../assets/images/final4.png'), // Tennis ball
  require('../../assets/images/final5.png'), // Cricket ball
  require('../../assets/images/final6.png'), // Cricket ball
  require('../../assets/images/final7.png'), // Cricket ball
];

const LETTERS = ['P', 'l', 'a', 'y', 'l', 'i', 'o'];
const BALL_AS_O_INDEX = 6;
const LETTER_COUNT = LETTERS.length;

const SHOW_LETTER_DELAY = 120; // Reduced from 160
const BALL_ANIM_DURATION = 450; // Reduced from 550
const FADE_OUT_DURATION = 300; // Reduced from 500
const HOLD_DURATION = 400; // Reduced from 800

const AnimatedText = Animated.createAnimatedComponent(Text);
const AnimatedView = Animated.createAnimatedComponent(View);

const SplashScreen = () => {
  const navigation = useNavigation();
  const { isAuthenticated, user } = useAuth();

  const [currentStep, setCurrentStep] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [shouldUnmount, setShouldUnmount] = useState(false);

  const letterAnims = useRef(
    Array.from({ length: LETTER_COUNT }, () => ({
      opacity: new Animated.Value(0),
      translateX: new Animated.Value(-100),
    }))
  ).current;

  const ballOPositionY = useRef(new Animated.Value(-60)).current;
  const ballOPositionX = useRef(new Animated.Value(30)).current;
  const ballOOpacity = useRef(new Animated.Value(0)).current;

  const containerOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let timers = [];
    let running = true;

    LETTERS.forEach((_, idx) => {
      if (idx < BALL_AS_O_INDEX) {
        timers.push(
          setTimeout(() => {
            if (!running) return;
            // First move the letter into position, THEN fade it in
            // This ensures letters are hidden until they reach their place
            Animated.sequence([
              Animated.timing(letterAnims[idx].translateX, {
                toValue: 0,
                duration: 330,
                useNativeDriver: true,
              }),
              Animated.timing(letterAnims[idx].opacity, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true,
              }),
            ]).start(() => {
              setCurrentStep((prev) => Math.max(prev, idx + 1));
            });
          }, idx * SHOW_LETTER_DELAY)
        );
      }
    });

    timers.push(
      setTimeout(() => {
        if (!running) return;

        // First move ball into position, then fade it in (hidden until in place)
        Animated.sequence([
          Animated.parallel([
            Animated.timing(ballOPositionY, {
              toValue: 0,
              duration: BALL_ANIM_DURATION,
              easing: Animated.Easing ? Animated.Easing.bounce : undefined,
              useNativeDriver: true,
            }),
            Animated.timing(ballOPositionX, {
              toValue: 0,
              duration: BALL_ANIM_DURATION,
              useNativeDriver: true,
            }),
            Animated.timing(letterAnims[BALL_AS_O_INDEX].translateX, {
              toValue: 0,
              duration: BALL_ANIM_DURATION,
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(ballOOpacity, {
              toValue: 1,
              duration: 200,
              useNativeDriver: true,
            }),
            Animated.timing(letterAnims[BALL_AS_O_INDEX].opacity, {
              toValue: 1,
              duration: 200,
              useNativeDriver: true,
            }),
          ]),
        ]).start(() => {
          setCurrentStep(LETTER_COUNT);

          // Wait a bit, then fade out and navigate
          setTimeout(() => {
            // Start fade out
            Animated.timing(containerOpacity, {
              toValue: 0,
              duration: FADE_OUT_DURATION,
              useNativeDriver: true,
            }).start(() => {
              // Only navigate after fade completes to prevent white flash
              setIsDone(true);
              checkOnboardingStatus();
              // Keep mounted a bit longer to ensure smooth transition
              setTimeout(() => {
                setShouldUnmount(true);
              }, 200);
            });
          }, HOLD_DURATION);
        });
      }, BALL_AS_O_INDEX * SHOW_LETTER_DELAY + 320)
    );

    return () => {
      running = false;
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      if (isAuthenticated && user) {
        const isLocalProvider = user.provider === 'local' || !user.provider;
        const isUnverified = user.isVerified === false;

        if (isLocalProvider && isUnverified) {
          return;
        }
      }

      const onboardingCompleted = await AsyncStorage.getItem('onboardingCompleted');

      if (onboardingCompleted === 'true') {
        navigation.replace('Login');
      } else {
        navigation.replace('Onboarding');
      }
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      navigation.replace('Onboarding');
    }
  };

  // Don't return null immediately - keep the component mounted during navigation
  // to prevent white flash
  if (shouldUnmount) {
    return null;
  }

  return (
    <AnimatedView
      style={[
        styles.container,
        // {
        //   opacity: containerOpacity,
        // },
      ]}
    >
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={StyleSheet.absoluteFill}
      >
      <View style={styles.splashCenterWrap}>
        <View style={styles.textContainer}>
          {LETTERS.map((letter, idx) => {
            if (idx === BALL_AS_O_INDEX) {
              return (
                <View key="o-ball" style={{ width: 72, alignItems: 'center', justifyContent: 'flex-end' }}>
                  {/* Hidden "o" letter for alignment */}
                  <AnimatedText
                    style={[
                      styles.letter,
                      {
                        opacity: 0,
                        transform: [
                          { translateX: letterAnims[idx].translateX }
                        ]
                      }
                    ]}
                  >
                    o
                  </AnimatedText>
                  {/* Ball as "o" */}
                  <Animated.View
                    style={[
                      styles.ballOContainer,
                      {
                        opacity: ballOOpacity,
                        transform: [
                          { translateY: ballOPositionY },
                          { translateX: ballOPositionX }
                        ]
                      }
                    ]}
                  >
                    <Image
                      source={BALL_ASSETS[4]}
                      style={styles.ballO}
                      resizeMode="contain"
                    />
                  </Animated.View>
                </View>
              );
            }
            return (
              <AnimatedText
                key={idx}
                style={[
                  styles.letter,
                  {
                    opacity: letterAnims[idx].opacity,
                    transform: [{ translateX: letterAnims[idx].translateX }],
                  },
                ]}
              >
                {letter}
              </AnimatedText>
            );
          })}
        </View>
      </View>
      </LinearGradient>
    </AnimatedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent', // Fallback color (gradient will overlay)
  },
  splashCenterWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginBottom: 0,
    overflow: 'hidden', // Ensure letters are hidden when off-screen
  },
  letter: {
    fontSize: 72,
    fontWeight: 'bold',
    color: 'white',
    lineHeight: 72,
    overflow: 'hidden', // Ensure letters are hidden when off-screen
  },
  ballOContainer: {
    width: 72,
    height: 72,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    left: 0,
    top: 0,
    // marginBottom: 16,
  },
  ballO: {
    width: 60,
    height: 60,
    marginBottom: 10,
  },
});

export default SplashScreen;
