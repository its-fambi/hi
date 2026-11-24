/**
 * MotionButton - Press/tap feedback with haptic support and spring animations
 * Replaces AppButton with motion-enhanced interactions
 */

import React, { forwardRef, useCallback } from 'react';
import { Text, View, ViewStyle, TextStyle, TouchableOpacity, TouchableOpacityProps, StyleProp } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import HapticFeedback from 'react-native-haptic-feedback';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { colors } from '../../constants/colors';
import { springPresets, haptics, reducedMotion } from '../../constants/motion';
import { radius, spacing } from '../../constants/spacing';

export interface MotionButtonProps extends Omit<TouchableOpacityProps, 'onPress' | 'children' | 'style'> {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  hapticType?: keyof typeof haptics;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
}

const variantStyles = {
  primary: {
    bg: colors.interactive.primary,
    bgPress: colors.interactive.primaryPress,
    bgDisabled: colors.interactive.primaryDisabled,
    text: colors.text.onBrand,
    border: 'transparent',
  },
  secondary: {
    bg: colors.surface.secondary,
    bgPress: colors.surface.tertiary,
    bgDisabled: colors.border.secondary,
    text: colors.text.primary,
    border: colors.border.primary,
  },
  ghost: {
    bg: 'transparent',
    bgPress: colors.surface.tertiary,
    bgDisabled: 'transparent',
    text: colors.interactive.primary,
    border: 'transparent',
  },
  danger: {
    bg: colors.status.danger,
    bgPress: colors.status.danger,
    bgDisabled: colors.status.dangerBorder,
    text: colors.text.onBrand,
    border: 'transparent',
  },
  success: {
    bg: colors.status.success,
    bgPress: colors.status.success,
    bgDisabled: colors.status.successBorder,
    text: colors.text.onBrand,
    border: 'transparent',
  },
  outline: {
    bg: 'transparent',
    bgPress: colors.surface.tertiary,
    bgDisabled: 'transparent',
    text: colors.text.primary,
    border: colors.border.primary,
  },
};

const sizeStyles = {
  sm: { px: spacing.md, py: spacing.xs, fontSize: 13, gap: spacing.xs, borderRadius: radius.sm },
  md: { px: spacing.lg, py: spacing.sm, fontSize: 15, gap: spacing.sm, borderRadius: radius.md },
  lg: { px: spacing.xl, py: spacing.md, fontSize: 16, gap: spacing.md, borderRadius: radius.lg },
  xl: { px: spacing.xxl, py: spacing.lg, fontSize: 18, gap: spacing.lg, borderRadius: radius.lg },
};

const MotionButton = forwardRef<React.ElementRef<typeof TouchableOpacity> | null, MotionButtonProps>(
  (
    {
      title,
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      disabled = false,
      leftIcon,
      rightIcon,
      onPress,
      onLongPress,
      hapticType = 'light',
      style,
      contentStyle,
      titleStyle,
      ...props
    },
    ref
  ) => {
    const { reduceMotion } = useReducedMotion();
    const isPressed = useSharedValue(0);
    const isLoading = useSharedValue(loading);

    const v = variantStyles[variant];
    const s = sizeStyles[size];

    const springConfig = reduceMotion ? reducedMotion.springOverrides : springPresets.buttonPress;
    const releaseConfig = reduceMotion ? reducedMotion.springOverrides : springPresets.buttonRelease;

    const animatedStyle = useAnimatedStyle(() => {
      const scale = isPressed.value ? 0.96 : 1;
      return {
        transform: [{ scale }],
        backgroundColor: isPressed.value ? v.bgPress : isLoading.value ? v.bgDisabled : v.bg,
        borderColor: isPressed.value ? v.border : v.border,
      };
    });

    const handlePressIn = useCallback(() => {
      if (disabled || loading) return;
      isPressed.value = withSpring(1, springConfig);
      if (!reduceMotion) {
        HapticFeedback.trigger(haptics[hapticType], { enableVibrateFallback: true });
      }
    }, [disabled, loading, hapticType, reduceMotion, springConfig]);

    const handlePressOut = useCallback(() => {
      if (disabled || loading) return;
      isPressed.value = withSpring(0, releaseConfig);
    }, [disabled, loading, releaseConfig]);

    const handlePress = useCallback(() => {
      if (disabled || loading) return;
      onPress?.();
    }, [disabled, loading, onPress]);

    const handleLongPress = useCallback(() => {
      if (disabled || loading) return;
      HapticFeedback.trigger(haptics.medium, { enableVibrateFallback: true });
      onLongPress?.();
    }, [disabled, loading, onLongPress]);

    const containerStyle: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: s.gap,
      paddingHorizontal: s.px,
      paddingVertical: s.py,
      borderRadius: s.borderRadius,
      borderWidth: variant === 'outline' || variant === 'secondary' ? 1 : 0,
      borderColor: v.border as string,
      backgroundColor: v.bg,
      width: fullWidth ? '100%' : undefined,
      opacity: disabled || loading ? 0.6 : 1,
      ...(style as ViewStyle),
    };

    const textStyle: TextStyle = {
      color: v.text,
      fontSize: s.fontSize,
      fontWeight: '700',
      letterSpacing: 0.3,
      textAlign: 'center',
      ...(titleStyle as TextStyle),
    };

    return (
      <Animated.View style={animatedStyle}>
        <TouchableOpacity
          ref={ref}
          style={containerStyle}
          activeOpacity={1}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={handlePress}
          onLongPress={handleLongPress}
          disabled={disabled || loading}
          accessible={true}
          accessibilityRole="button"
          accessibilityState={{ disabled: disabled || loading, busy: loading }}
          accessibilityLabel={loading ? 'Loading' : title}
          {...props}
        >
          {loading ? (
            <Animated.View
              style={{
                width: s.fontSize,
                height: s.fontSize,
                borderRadius: s.fontSize / 2,
                borderWidth: 2,
                borderColor: v.text,
                borderRightColor: 'transparent',
              }}
            />
          ) : (
            <View
              style={[
                { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s.gap },
                contentStyle as ViewStyle,
              ]}
            >
              {leftIcon && <View>{leftIcon}</View>}
              <Text style={textStyle}>{title}</Text>
              {rightIcon && <View>{rightIcon}</View>}
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  }
);

MotionButton.displayName = 'MotionButton';

export { MotionButton };