import React, { useRef, useEffect, useState } from 'react';
import { View, Image, StyleSheet, Animated } from 'react-native';
import { getAppConfig } from '../services/appConfig';

const BALL_ASSETS = [
  require('../assets/images/final1.png'),
  require('../assets/images/final2.png'),
  require('../assets/images/final3.png'),
  require('../assets/images/final4.png'),
  require('../assets/images/final5.png'),
  require('../assets/images/final6.png'),
  require('../assets/images/final7.png'),
  require('../assets/images/final8.png'),
  require('../assets/images/final9.png'),
  require('../assets/images/final10.png'),
];

const BOUNCE_INTERVAL = 1000;
const BALL_SIZE = 18;
const RANDOM_BOUNCE = false;

const MODE_HEARTBEAT = 'heartbeat';
const MODE_BLINK = 'blink';

const AnimatedImage = Animated.createAnimatedComponent(Image);

const BouncingOBall = ({
  bounceInterval = BOUNCE_INTERVAL,
  ballSize = BALL_SIZE,
  randomBounce = RANDOM_BOUNCE,
  animationMode = MODE_HEARTBEAT,
  style,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const lastIdxRef = useRef(0);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const isMounted = useRef(true);

  // Heartbeat (scale up, then down, like pulse) animation
  useEffect(() => {
    if (animationMode !== MODE_HEARTBEAT) return;
    isMounted.current = true;
    scaleAnim.setValue(1);
    const pulseUp = Animated.timing(scaleAnim, {
      toValue: 1.25,
      duration: bounceInterval * 0.4,
      easing: Animated.Easing ? Animated.Easing.inOut(Animated.Easing.ease) : undefined,
      useNativeDriver: true,
    });

    const pulseDown = Animated.timing(scaleAnim, {
      toValue: 1,
      duration: bounceInterval * 0.6,
      easing: Animated.Easing ? Animated.Easing.inOut(Animated.Easing.ease) : undefined,
      useNativeDriver: true,
    });

    const loop = Animated.loop(
      Animated.sequence([
        pulseUp,
        pulseDown,
      ])
    );
    loop.start();

    return () => {
      isMounted.current = false;
      scaleAnim.stopAnimation();
    };
    // eslint-disable-next-line
  }, [animationMode, bounceInterval, scaleAnim]);

  // Blink animation (opacity fade in/out)
  useEffect(() => {
    if (animationMode !== MODE_BLINK) return;
    isMounted.current = true;
    opacityAnim.setValue(1);

    const fadeOut = Animated.timing(opacityAnim, {
      toValue: 0.35,
      duration: bounceInterval * 0.4,
      easing: Animated.Easing ? Animated.Easing.inOut(Animated.Easing.ease) : undefined,
      useNativeDriver: true,
    });
    const fadeIn = Animated.timing(opacityAnim, {
      toValue: 1,
      duration: bounceInterval * 0.6,
      easing: Animated.Easing ? Animated.Easing.inOut(Animated.Easing.ease) : undefined,
      useNativeDriver: true,
    });
    const loop = Animated.loop(
      Animated.sequence([
        fadeOut,
        fadeIn,
      ])
    );
    loop.start();

    return () => {
      isMounted.current = false;
      opacityAnim.stopAnimation();
    };
    // eslint-disable-next-line
  }, [animationMode, bounceInterval, opacityAnim]);

  // Ball asset timer/sequential/random (for both modes)
  useEffect(() => {
    isMounted.current = true;
    const timer = setInterval(() => {
      if (!isMounted.current) return;
      setActiveIdx(prev => {
        let next;
        if (!randomBounce) {
          next = (prev + 1) % BALL_ASSETS.length;
        } else {
          do {
            next = Math.floor(Math.random() * BALL_ASSETS.length);
          } while (next === lastIdxRef.current);
        }
        lastIdxRef.current = next;
        return next;
      });
    }, bounceInterval);
    return () => {
      isMounted.current = false;
      clearInterval(timer);
    };
  }, [bounceInterval, randomBounce]);

  // Select animation style according to mode
  const animatedStyle =
    animationMode === MODE_HEARTBEAT
      ? {
          transform: [{ scale: scaleAnim }],
        }
      : animationMode === MODE_BLINK
      ? {
          opacity: opacityAnim,
        }
      : {};

  return (
    <AnimatedImage
      source={BALL_ASSETS[activeIdx]}
      style={[
        {
          width: ballSize,
          height: ballSize,
          marginLeft: 0,
          marginRight: 0,
          marginBottom: 5,
          alignSelf: 'center',
        },
        animatedStyle,
        style,
      ]}
      resizeMode="contain"
      pointerEvents="none"
      accessibilityLabel="Animated Heartbeat/Blinking Sports Ball Logo"
    />
  );
};

interface AnimatedLogoProps {
  size?: number;
  ballSize?: number;
}

const AnimatedLogo: React.FC<AnimatedLogoProps> = ({ 
  size = 120, 
  ballSize = 24 
}) => {
  const [logoAnimationMode, setLogoAnimationMode] = useState(MODE_HEARTBEAT);

  // Fetch logo blinking config from backend
  useEffect(() => {
    const loadLogoConfig = async () => {
      try {
        const config = await getAppConfig();
        const logoBlinking = config?.uiSettings?.logoBlinking;
        
        // Map backend config to animation mode
        if (logoBlinking === 'blink') {
          setLogoAnimationMode(MODE_BLINK);
        } else if (logoBlinking === 'heartbeat') {
          setLogoAnimationMode(MODE_HEARTBEAT);
        } else if (logoBlinking === 'none') {
          setLogoAnimationMode(null); // No animation
        } else {
          // Default to heartbeat if not specified
          setLogoAnimationMode(MODE_HEARTBEAT);
        }
      } catch (error) {
        console.error('Error loading logo config:', error);
        // Default to heartbeat on error
        setLogoAnimationMode(MODE_HEARTBEAT);
      }
    };

    loadLogoConfig();
  }, []);

  // Calculate sizes based on header proportions (35x35 playli, 18px ball)
  // Scale proportionally to the requested size
  const scaleFactor = size / 60; // Base size is ~60px (35 + 18 + spacing)
  const playliImageSize = 35 * scaleFactor;
  const scaledBallSize = ballSize * scaleFactor;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View style={styles.logoRow}>
        <Image
          source={require('../assets/images/playli.png')}
          style={[styles.playliImage, { width: playliImageSize, height: playliImageSize }]}
          resizeMode="contain"
        />
        {logoAnimationMode ? (
          <BouncingOBall
            bounceInterval={BOUNCE_INTERVAL}
            ballSize={scaledBallSize}
            randomBounce={RANDOM_BOUNCE}
            animationMode={logoAnimationMode}
            style={{ marginLeft: -2, marginRight: 2 }}
          />
        ) : (
          <Image
            source={BALL_ASSETS[0]}
            style={[
              {
                width: scaledBallSize,
                height: scaledBallSize,
                marginLeft: -2,
                marginRight: 2,
                alignSelf: 'center',
              },
            ]}
            resizeMode="contain"
            pointerEvents="none"
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playliImage: {
    resizeMode: 'contain',
  },
});

export default AnimatedLogo;

