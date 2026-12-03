import React, { useEffect } from 'react';
import { View, StyleSheet, Image, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withDelay,
  withSpring,
  interpolate,
  Extrapolate,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { colors } from '../constants/colors';

interface LoadingScreenProps {
  isLoading: boolean;
  onFinish: () => void;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ isLoading, onFinish }) => {
  // Roulette wheel spin animation (continuous)
  const wheelRotate = useSharedValue(0);
  const wheelAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${wheelRotate.value}deg` }],
  }));

  // Sparkle twinkle animations (staggered)
  const sparkle1 = useSharedValue(0.3);
  const sparkle2 = useSharedValue(0.7);
  const sparkle3 = useSharedValue(0.4);
  const sparkleAnimatedStyle1 = useAnimatedStyle(() => ({
    opacity: sparkle1.value,
    transform: [{ scale: interpolate(sparkle1.value, [0, 1], [0.6, 1.1]) }],
  }));
  const sparkleAnimatedStyle2 = useAnimatedStyle(() => ({
    opacity: sparkle2.value,
    transform: [{ scale: interpolate(sparkle2.value, [0, 1], [0.6, 1.1]) }],
  }));
  const sparkleAnimatedStyle3 = useAnimatedStyle(() => ({
    opacity: sparkle3.value,
    transform: [{ scale: interpolate(sparkle3.value, [0, 1], [0.6, 1.1]) }],
  }));

  // Hanger float animation (gentle bob)
  const hangerFloat = useSharedValue(0);
  const hangerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: hangerFloat.value }],
  }));

  // Start animations on mount
  useEffect(() => {
    // Continuous wheel spin (360deg over 4s, repeat)
    wheelRotate.value = withRepeat(
      withTiming(360, { duration: 4000, easing: Easing.linear }),
      -1,
      false
    );

    // Sparkle 1: slow pulse
    sparkle1.value = withRepeat(
      withTiming(1, { duration: 1500, easing: Easing.linear }),
      -1,
      true
    );

    // Sparkle 2: medium pulse (offset)
    sparkle2.value = withDelay(500, withRepeat(
      withTiming(1, { duration: 1200, easing: Easing.linear }),
      -1,
      true
    ));

    // Sparkle 3: fast pulse (offset)
    sparkle3.value = withDelay(1000, withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.linear }),
      -1,
      true
    ));

    // Hanger gentle float
    hangerFloat.value = withRepeat(
      withTiming(-8, { duration: 1500, easing: Easing.linear }),
      -1,
      true
    );
  }, []);

  // Call onFinish when loading completes
  useEffect(() => {
    if (!isLoading) {
      onFinish();
    }
  }, [isLoading, onFinish]);

  if (!isLoading) {
    return null;
  }

  return (
    <Animated.View style={[styles.container, hangerAnimatedStyle]}>
      {/* Background gradient glow */}
      <Animated.View style={styles.glow} />

      {/* Sparkles */}
      <Animated.View style={[styles.sparkle, sparkleAnimatedStyle1]} />
      <Animated.View style={[styles.sparkle, { left: 60, top: 120 }, sparkleAnimatedStyle2]} />
      <Animated.View style={[styles.sparkle, { left: 240, top: 280 }, sparkleAnimatedStyle3]} />

      {/* Emblem container - roulette wheel + hanger */}
      <View style={styles.emblemContainer}>
        <Animated.View style={[styles.wheelContainer, wheelAnimatedStyle]}>
          <Image source={require('../assets/images/roulette-wheel.png')} style={styles.emblem} />
        </Animated.View>
      </View>

      {/* Loading text */}
      <Animated.View style={styles.textContainer}>
        <Text style={styles.text}>Loading Closet Roulette...</Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101014',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  glow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#6A0DAD',
    opacity: 0.15,
    top: -100,
    left: -100,
    zIndex: -1,
  },
  sparkle: {
    position: 'absolute',
    width: 24,
    height: 24,
    backgroundColor: '#fff',
    opacity: 0.3,
    zIndex: -1,
    transform: [{ rotate: '45deg' }],
  },
  emblemContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  wheelContainer: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblem: {
    width: 180,
    height: 180,
  },
  textContainer: {
    alignItems: 'center',
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 1,
  },
});

export default LoadingScreen;