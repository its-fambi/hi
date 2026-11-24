/**
 * MotionView - Animated container with enter/exit/layout animations
 * The foundation for all motion-enhanced components
 */

import React, { forwardRef, useEffect } from 'react';
import { View, ViewStyle, StyleProp } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { duration, easing, springPresets, reducedMotion } from '../../constants/motion';
import type { SpringPreset } from '../../constants/motion';

export interface MotionViewProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  // Animation controls
  enterAnimation?: 'fade' | 'fadeIn' | 'slideUp' | 'slideDown' | 'slideLeft' | 'slideRight' | 'scale' | 'none';
  exitAnimation?: 'fade' | 'fadeIn' | 'slideUp' | 'slideDown' | 'slideLeft' | 'slideRight' | 'scale' | 'none';
  layoutAnimation?: boolean;
  delay?: number;
  duration?: number;
  springPreset?: SpringPreset;
  // Callbacks
  onEnterComplete?: () => void;
  onExitComplete?: () => void;
  // Visibility control
  visible?: boolean;
  // Reduced motion
  respectReducedMotion?: boolean;
}

const MotionView = forwardRef<Animated.View, MotionViewProps>(
  (
    {
      children,
      style,
      enterAnimation = 'fade',
      exitAnimation = 'fade',
      layoutAnimation = true,
      delay: delayProp = 0,
      duration: durationProp,
      springPreset = 'smooth',
      onEnterComplete,
      onExitComplete,
      visible = true,
      respectReducedMotion = true,
    },
    ref
  ) => {
    const { reduceMotion } = useReducedMotion();
    const shouldReduce = respectReducedMotion && reduceMotion;

    const opacity = useSharedValue(visible ? (shouldReduce ? 1 : 0) : 0);
    const translateY = useSharedValue(visible ? (shouldReduce ? 0 : 50) : 50);
    const translateX = useSharedValue(0);
    const scale = useSharedValue(visible ? (shouldReduce ? 1 : 0.9) : 0.9);

    const animDuration = shouldReduce ? reducedMotion.durationMultiplier * 1000 : (durationProp ?? duration.normal);
    const springConfig = shouldReduce ? reducedMotion.springOverrides : springPresets[springPreset as keyof typeof springPresets];

    const runEnterAnimation = () => {
      if (shouldReduce) {
        opacity.value = 1;
        translateY.value = 0;
        translateX.value = 0;
        scale.value = 1;
        runOnJS(onEnterComplete ?? (() => {}))();
        return;
      }

      switch (enterAnimation) {
        case 'fade':
        case 'fadeIn':
          opacity.value = withTiming(1, { duration: animDuration, easing: easing.enter }, () =>
            runOnJS(onEnterComplete ?? (() => {}))()
          );
          break;
        case 'slideUp':
          opacity.value = withTiming(1, { duration: animDuration, easing: easing.enter });
          translateY.value = withSpring(0, springConfig);
          break;
        case 'slideDown':
          opacity.value = withTiming(1, { duration: animDuration, easing: easing.enter });
          translateY.value = withSpring(0, springConfig);
          break;
        case 'slideLeft':
          opacity.value = withTiming(1, { duration: animDuration, easing: easing.enter });
          translateX.value = withSpring(0, springConfig);
          break;
        case 'slideRight':
          opacity.value = withTiming(1, { duration: animDuration, easing: easing.enter });
          translateX.value = withSpring(0, springConfig);
          break;
        case 'scale':
          opacity.value = withTiming(1, { duration: animDuration, easing: easing.enter });
          scale.value = withSpring(1, springConfig);
          break;
        case 'none':
          opacity.value = 1;
          translateY.value = 0;
          translateX.value = 0;
          scale.value = 1;
          runOnJS(onEnterComplete ?? (() => {}))();
          break;
      }
    };

    const runExitAnimation = (callback?: () => void) => {
      if (shouldReduce) {
        opacity.value = 0;
        runOnJS(() => (callback ?? onExitComplete)?.())();
        return;
      }

      const exitDuration = animDuration * 0.6;

      switch (exitAnimation) {
        case 'fade':
        case 'fadeIn':
          opacity.value = withTiming(0, { duration: exitDuration, easing: easing.exit }, () =>
            runOnJS(() => (callback ?? onExitComplete)?.())()
          );
          break;
        case 'slideUp':
          opacity.value = withTiming(0, { duration: exitDuration, easing: easing.exit });
          translateY.value = withSpring(-50, springConfig, () =>
            runOnJS(() => (callback ?? onExitComplete)?.())()
          );
          break;
        case 'slideDown':
          opacity.value = withTiming(0, { duration: exitDuration, easing: easing.exit });
          translateY.value = withSpring(50, springConfig, () =>
            runOnJS(() => (callback ?? onExitComplete)?.())()
          );
          break;
        case 'slideLeft':
          opacity.value = withTiming(0, { duration: exitDuration, easing: easing.exit });
          translateX.value = withSpring(-50, springConfig, () =>
            runOnJS(() => (callback ?? onExitComplete)?.())()
          );
          break;
        case 'slideRight':
          opacity.value = withTiming(0, { duration: exitDuration, easing: easing.exit });
          translateX.value = withSpring(50, springConfig, () =>
            runOnJS(() => (callback ?? onExitComplete)?.())()
          );
          break;
        case 'scale':
          opacity.value = withTiming(0, { duration: exitDuration, easing: easing.exit });
          scale.value = withSpring(0.9, springConfig, () =>
            runOnJS(() => (callback ?? onExitComplete)?.())()
          );
          break;
        case 'none':
          opacity.value = 0;
          runOnJS(() => (callback ?? onExitComplete)?.())();
          break;
      }
    };

    useEffect(() => {
      if (visible) {
        runEnterAnimation();
      } else {
        runExitAnimation();
      }
    }, [visible]);

    const animatedStyle = useAnimatedStyle(() => ({
      opacity: opacity.value,
      transform: [
        { translateY: translateY.value },
        { translateX: translateX.value },
        { scale: scale.value },
      ],
    }));

    const containerStyle: StyleProp<ViewStyle> = [
      style,
      layoutAnimation ? ({ layout: 'auto' } as ViewStyle & { layout?: 'auto' }) : undefined,
    ];

    return (
      <Animated.View ref={ref} style={containerStyle}>
        <Animated.View style={animatedStyle}>{children}</Animated.View>
      </Animated.View>
    );
  }
);

MotionView.displayName = 'MotionView';

export { MotionView };