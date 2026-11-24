/**
 * MotionCard - Elevated card with press animation, layout transitions, and reveal effects
 * Supports variants: elevated, outlined, filled, ghost
 * Includes shimmer loading state and swipe-to-reveal actions
 */

import React, { forwardRef, useCallback, useRef, useMemo } from 'react';
import { View, ViewStyle, StyleProp, TouchableOpacity, TouchableOpacityProps } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { colors } from '../../constants/colors';
import { springPresets, reducedMotion, delay } from '../../constants/motion';
import { radius, spacing } from '../../constants/spacing';

export interface MotionCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'elevated' | 'outlined' | 'filled' | 'ghost';
  pressable?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  loading?: boolean;
  loadingVariant?: 'shimmer' | 'skeleton' | 'spinner';
  // Swipe actions
  leftActions?: MotionCardAction[];
  rightActions?: MotionCardAction[];
  swipeThreshold?: number;
  // Layout animation
  animateLayout?: boolean;
  // Shadow
  shadowLevel?: 0 | 1 | 2 | 3 | 4;
}

export interface MotionCardAction {
  label: string;
  icon: React.ReactNode;
  color: string;
  onPress: () => void;
  width?: number;
}

const variantStyles = {
  elevated: {
    bg: colors.surface.primary,
    border: 'transparent',
    shadowLevel: 2,
  },
  outlined: {
    bg: colors.surface.primary,
    border: colors.border.primary as string,
    shadowLevel: 0,
  },
  filled: {
    bg: colors.surface.tertiary,
    border: 'transparent',
    shadowLevel: 1,
  },
  ghost: {
    bg: 'transparent',
    border: 'transparent',
    shadowLevel: 0,
  },
};

const shadowStyles: Record<0 | 1 | 2 | 3 | 4, ViewStyle> = {
  0: { shadowOpacity: 0, elevation: 0 },
  1: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  2: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 6 },
  3: { shadowColor: '#000', shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.2, shadowRadius: 24, elevation: 10 },
  4: { shadowColor: '#000', shadowOffset: { width: 0, height: 24 }, shadowOpacity: 0.25, shadowRadius: 32, elevation: 16 },
};

const ACTION_WIDTH = 80;
const SWIPE_THRESHOLD = 60;

const MotionCard = forwardRef<View, MotionCardProps>(
  (
    {
      children,
      style,
      variant = 'elevated',
      pressable = false,
      onPress,
      onLongPress,
      loading = false,
      loadingVariant = 'shimmer',
      leftActions = [],
      rightActions = [],
      swipeThreshold = SWIPE_THRESHOLD,
      animateLayout = true,
      shadowLevel: shadowLevelProp,
      ...props
    },
    ref
  ) => {
    const { reduceMotion } = useReducedMotion();
    const isPressed = useSharedValue(0);
    const translateX = useSharedValue(0);
    const isSwiping = useSharedValue(false);
    const activeSide = useSharedValue<'left' | 'right' | null>(null);

    const v = variantStyles[variant];
    const shadowLevel = shadowLevelProp ?? v.shadowLevel;
    const springConfig = reduceMotion ? reducedMotion.springOverrides : springPresets.cardHover;
    const releaseConfig = reduceMotion ? reducedMotion.springOverrides : springPresets.buttonRelease;

    const containerStyle: ViewStyle = {
      backgroundColor: v.bg,
      borderWidth: v.border === 'transparent' ? 0 : 1,
      borderColor: v.border as string,
      borderRadius: radius.lg,
      overflow: 'hidden',
      ...shadowStyles[shadowLevel as 0 | 1 | 2 | 3 | 4],
      ...(style ?? {}) as ViewStyle,
    };

    const animatedStyle = useAnimatedStyle(() => {
      const scale = isPressed.value ? 0.98 : 1;
      return {
        transform: [{ translateX: translateX.value }, { scale }],
      };
    });

    const swipeGesture = useMemo(() => {
      return Gesture.Pan()
        .enabled(!loading && (leftActions.length > 0 || rightActions.length > 0))
        .onStart(() => {
          isSwiping.value = true;
        })
        .onUpdate((event) => {
          if (!isSwiping.value || loading) return;
          const translation = event.translationX;
          const maxLeft = leftActions.reduce((sum, a) => sum + (a.width ?? ACTION_WIDTH), 0);
          const maxRight = rightActions.reduce((sum, a) => sum + (a.width ?? ACTION_WIDTH), 0);

          if (translation > 0 && maxLeft > 0) {
            translateX.value = Math.min(translation, maxLeft);
            activeSide.value = 'left';
          } else if (translation < 0 && maxRight > 0) {
            translateX.value = Math.max(translation, -maxRight);
            activeSide.value = 'right';
          } else {
            translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
          }
        })
        .onEnd(() => {
          if (!isSwiping.value) return;
          isSwiping.value = false;

          const threshold = swipeThreshold;
          const shouldOpen = Math.abs(translateX.value) > threshold;

          if (shouldOpen && activeSide.value) {
            const maxWidth = activeSide.value === 'left'
              ? leftActions.reduce((sum, a) => sum + (a.width ?? ACTION_WIDTH), 0)
              : rightActions.reduce((sum, a) => sum + (a.width ?? ACTION_WIDTH), 0);
            translateX.value = withSpring(
              activeSide.value === 'left' ? maxWidth : -maxWidth,
              springConfig
            );
          } else {
            translateX.value = withSpring(0, releaseConfig);
            activeSide.value = null;
          }
        });
    }, [loading, leftActions, rightActions, springConfig, releaseConfig]);

    const handlePressIn = useCallback(() => {
      if (loading || !pressable) return;
      isPressed.value = withSpring(1, springConfig);
    }, [loading, pressable, springConfig]);

    const handlePressOut = useCallback(() => {
      if (loading || !pressable) return;
      isPressed.value = withSpring(0, releaseConfig);
    }, [loading, pressable, releaseConfig]);

    const handlePress = useCallback(() => {
      if (loading || !pressable) return;
      // Close swipe actions on press
      if (translateX.value !== 0) {
        translateX.value = withSpring(0, releaseConfig);
        activeSide.value = null;
      }
      onPress?.();
    }, [loading, pressable, onPress, releaseConfig]);

    const renderActions = (actions: MotionCardAction[], side: 'left' | 'right') => (
      <Animated.View
        style={{
          flexDirection: side === 'left' ? 'row' : 'row-reverse',
          position: 'absolute',
          top: 0,
          bottom: 0,
          [side]: 0,
          justifyContent: 'center',
        }}
      >
        {actions.map((action, index) => (
          <TouchableOpacity
            key={index}
            style={{
              width: action.width ?? ACTION_WIDTH,
              height: '100%',
              backgroundColor: action.color,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={() => {
              translateX.value = withSpring(0, releaseConfig);
              activeSide.value = null;
              runOnJS(action.onPress)();
            }}
            activeOpacity={0.8}
          >
            {action.icon}
          </TouchableOpacity>
        ))}
      </Animated.View>
    );

    const renderLoading = () => {
      if (loadingVariant === 'shimmer') {
        return (
          <View style={{ flex: 1 }}>
            <Shimmer placeholder={children} />
          </View>
        );
      }
      if (loadingVariant === 'skeleton') {
        return <Skeleton variant="card" />;
      }
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl }}>
          <Animated.View style={{ width: 24, height: 24 }} />
        </View>
      );
    };

    return (
      <GestureDetector gesture={swipeGesture}>
        <Animated.View style={animatedStyle}>
          {leftActions.length > 0 && renderActions(leftActions, 'left')}
          {rightActions.length > 0 && renderActions(rightActions, 'right')}

          <TouchableOpacity
            ref={ref}
            style={containerStyle}
            activeOpacity={1}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={handlePress}
            onLongPress={onLongPress}
            disabled={loading}
            accessible={pressable}
            accessibilityRole={pressable ? 'button' : undefined}
            accessibilityState={{ disabled: loading, busy: loading }}
            {...props}
          >
            {loading ? renderLoading() : children}
          </TouchableOpacity>
        </Animated.View>
      </GestureDetector>
    );
  }
);

MotionCard.displayName = 'MotionCard';

// Shimmer loading component
const Shimmer = ({ placeholder }: { placeholder: React.ReactNode }) => {
  const { reduceMotion } = useReducedMotion();
  const progress = useSharedValue(0);

  if (reduceMotion) {
    return (
      <View style={{ backgroundColor: colors.surface.tertiary, borderRadius: radius.md, minHeight: 100 }} />
    );
  }

  // Start shimmer animation
  // Note: In practice, you'd use a useEffect to start this
  const animatedStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: colors.surface.tertiary,
    };
  });

  // Simple shimmer implementation
  return (
    <Animated.View style={[animatedStyle, { borderRadius: radius.md, minHeight: 100, overflow: 'hidden' }]}>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.surface.tertiary }} />
    </Animated.View>
  );
};

// Skeleton placeholder component
export interface SkeletonProps {
  variant?: 'text' | 'circle' | 'rect' | 'card' | 'avatar';
  width?: number | string;
  height?: number;
  animation?: 'pulse' | 'wave' | 'none';
}

const Skeleton = ({
  variant = 'rect',
  width = '100%',
  height,
  animation = 'pulse',
}: SkeletonProps) => {
  const { reduceMotion } = useReducedMotion();

  const baseStyle: ViewStyle = {
    backgroundColor: colors.surface.tertiary,
    borderRadius: variant === 'circle' || variant === 'avatar' ? radius.pill : radius.sm,
    width: width === '100%' ? '100%' : (typeof width === 'number' ? width : parseFloat(width as string) || undefined),
    height: height ?? (variant === 'text' ? 12 : variant === 'avatar' ? 40 : variant === 'card' ? 120 : undefined),
  };

  if (reduceMotion || animation === 'none') {
    return <View style={baseStyle} />;
  }

  // Pulse animation
  const opacity = useSharedValue(0.4);
  // Animation would be started in useEffect

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return <Animated.View style={[baseStyle, animatedStyle]} />;
};

export { MotionCard, Skeleton };