/**
 * MotionModal - Accessible modal with spring animations, backdrop blur, and focus management
 * Supports sizes: sm, md, lg, xl, full
 * Variants: default, bottom-sheet, center, full-screen
 */

import React, { forwardRef, useEffect, useRef, useCallback, useImperativeHandle } from 'react';
import {
  View,
  ViewStyle,
  StyleProp,
  Text,
  TextStyle,
  TouchableOpacity,
  Keyboard,
  AccessibilityInfo,
  Platform,
  StyleSheet,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { BlurView } from 'expo-blur';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { colors } from '../../constants/colors';
import { springPresets, reducedMotion, duration, easing } from '../../constants/motion';
import { radius, spacing } from '../../constants/spacing';
import { MotionView } from './MotionView';
import { MotionButton } from './MotionButton';

export interface MotionModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  variant?: 'default' | 'bottom-sheet' | 'center' | 'full-screen';
  closeOnOverlayPress?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
  hideHeader?: boolean;
  headerActions?: React.ReactNode;
  footer?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  backdropOpacity?: number;
  backdropBlur?: number;
  // Accessibility
  accessibilityLabel?: string;
  // Animation overrides
  enterAnimation?: 'fade' | 'slideUp' | 'slideDown' | 'scale' | 'none';
  exitAnimation?: 'fade' | 'slideUp' | 'slideDown' | 'scale' | 'none';
  springPreset?: keyof typeof springPresets;
  // Bottom sheet specific
  snapPoints?: number[];
  initialSnap?: number;
  keyboardBehavior?: 'extend' | 'resize' | 'none';
}

export interface MotionModalRef {
  close: () => void;
  open: () => void;
  snapTo: (index: number) => void;
}

const sizeStyles = {
  sm: { maxWidth: 320, width: '90%' },
  md: { maxWidth: 400, width: '90%' },
  lg: { maxWidth: 520, width: '90%' },
  xl: { maxWidth: 640, width: '90%' },
  full: { maxWidth: '100%', width: '100%' },
};

type VariantAlign = 'center' | 'stretch';
type VariantJustify = 'center' | 'flex-end' | 'stretch';

interface VariantConfig {
  align: VariantAlign;
  justify: VariantJustify;
  borderRadius: number;
}

const variantConfig: Record<string, VariantConfig> = {
  default: { align: 'center', justify: 'center', borderRadius: radius.lg },
  'bottom-sheet': { align: 'stretch', justify: 'flex-end', borderRadius: radius.lg },
  center: { align: 'center', justify: 'center', borderRadius: radius.lg },
  'full-screen': { align: 'stretch', justify: 'stretch', borderRadius: 0 },
};

const DEFAULT_SNAP_POINTS = [0.25, 0.5, 0.9];

const MotionModal = forwardRef<MotionModalRef, MotionModalProps>(
  (
    {
      visible,
      onClose,
      children,
      title,
      subtitle,
      size = 'md',
      variant = 'default',
      closeOnOverlayPress = true,
      closeOnEscape = true,
      showCloseButton = true,
      hideHeader = false,
      headerActions,
      footer,
      style,
      contentStyle,
      backdropOpacity = 0.5,
      backdropBlur = 20,
      accessibilityLabel,
      enterAnimation = variant === 'bottom-sheet' ? 'slideUp' : 'scale',
      exitAnimation = variant === 'bottom-sheet' ? 'slideDown' : 'scale',
      springPreset = 'modalEnter',
      snapPoints = DEFAULT_SNAP_POINTS,
      initialSnap = 1,
      keyboardBehavior = 'resize',
    },
    ref
  ) => {
    const { reduceMotion } = useReducedMotion();
    const backdropOpacitySV = useSharedValue(visible ? (reduceMotion ? 1 : 0) : 0);
    const contentTranslateY = useSharedValue(visible ? (reduceMotion ? 0 : 50) : 50);
    const contentScale = useSharedValue(visible ? (reduceMotion ? 1 : 0.9) : 0.9);
    const isMounted = useSharedValue(visible);
    const keyboardHeight = useSharedValue(0);

    const springConfig = reduceMotion ? reducedMotion.springOverrides : springPresets[springPreset];
    const exitConfig = reduceMotion ? reducedMotion.springOverrides : springPresets.modalExit;
    const animDuration = reduceMotion ? 0 : duration.normal;

    const sizeConfig = sizeStyles[size];
    const variantCfg = variantConfig[variant];

    // Focus management refs
    const contentRef = useRef<View>(null);
    const closeButtonRef = useRef<React.ElementRef<typeof TouchableOpacity>>(null);
    const firstFocusableRef = useRef<React.ElementRef<typeof TouchableOpacity>>(null);
    const lastFocusableRef = useRef<React.ElementRef<typeof TouchableOpacity>>(null);
    const previousActiveElement = useRef<Element | null>(null);

    // Handle keyboard
    useEffect(() => {
      if (Platform.OS !== 'web' && keyboardBehavior !== 'none') {
        const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
          keyboardHeight.value = e.endCoordinates.height;
        });
        const hideSub = Keyboard.addListener('keyboardDidHide', () => {
          keyboardHeight.value = 0;
        });
        return () => {
          showSub.remove();
          hideSub.remove();
        };
      }
    }, [keyboardBehavior]);

    // Open animation
    const runEnterAnimation = useCallback(() => {
      isMounted.value = true;

      if (reduceMotion) {
        backdropOpacitySV.value = 1;
        contentTranslateY.value = 0;
        contentScale.value = 1;
        return;
      }

      backdropOpacitySV.value = withTiming(backdropOpacity, { duration: animDuration, easing: easing.enter });
      contentTranslateY.value = withSpring(0, springConfig);
      contentScale.value = withSpring(1, springConfig);
    }, [reduceMotion, backdropOpacity, animDuration, springConfig]);

    // Close animation
    const runExitAnimation = useCallback(
      (callback?: () => void) => {
        if (reduceMotion) {
          backdropOpacitySV.value = 0;
          contentTranslateY.value = variant === 'bottom-sheet' ? 500 : 50;
          contentScale.value = 0.9;
          runOnJS(() => {
            isMounted.value = false;
            callback?.();
          })();
          return;
        }

        const exitDuration = animDuration * 0.6;

        backdropOpacitySV.value = withTiming(0, { duration: exitDuration, easing: easing.exit });
        contentTranslateY.value = withSpring(
          variant === 'bottom-sheet' ? 500 : 50,
          exitConfig
        );
        contentScale.value = withSpring(0.9, exitConfig, () => {
          runOnJS(() => {
            isMounted.value = false;
            callback?.();
          })();
        });
      },
      [reduceMotion, variant, animDuration, exitConfig]
    );

    const close = useCallback(() => {
      runExitAnimation(onClose);
    }, [runExitAnimation, onClose]);

    const open = useCallback(() => {
      runEnterAnimation();
    }, [runEnterAnimation]);

    const snapTo = useCallback((index: number) => {
      // For bottom sheet snap points
      if (snapPoints[index] !== undefined) {
        // Implementation would animate to snap point
      }
    }, [snapPoints]);

    // Expose methods via ref
    useImperativeHandle(ref, () => ({ close, open, snapTo }));

    // Focus management
    useEffect(() => {
      if (visible) {
        // Store previous focus
        if (Platform.OS === 'web') {
          previousActiveElement.current = document.activeElement;
        }

        // Trap focus (web only - React Native handles focus differently)
        if (Platform.OS === 'web') {
          const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && closeOnEscape) {
              close();
              return;
            }

            if (e.key === 'Tab') {
              // Use DOM querySelectorAll on web
              const container = contentRef.current as unknown as HTMLElement;
              const focusables = container?.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
              );
              if (!focusables?.length) return;

              const first = focusables[0] as HTMLElement;
              const last = focusables[focusables.length - 1] as HTMLElement;

              if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
              } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
              }
            }
          };

          document.addEventListener('keydown', handleKeyDown);
          // Focus first focusable element
          setTimeout(() => {
            firstFocusableRef.current?.focus?.();
          }, 100);

          return () => {
            document.removeEventListener('keydown', handleKeyDown);
            (previousActiveElement.current as HTMLElement)?.focus?.();
          };
        }
      }
    }, [visible, closeOnEscape, close]);

    // Announce for screen readers
    useEffect(() => {
      if (visible && accessibilityLabel) {
        AccessibilityInfo.announceForAccessibility(accessibilityLabel);
      }
    }, [visible, accessibilityLabel]);

    if (!isMounted.value && !visible) {
      return null;
    }

    const backdropStyle = useAnimatedStyle(() => ({
      opacity: backdropOpacitySV.value,
    }));

    const contentStyleAnimated = useAnimatedStyle(() => ({
      transform: [
        { translateY: contentTranslateY.value },
        { scale: contentScale.value },
      ],
    }));

    const containerSize = sizeStyles[size];
    const contentContainerStyle: ViewStyle = {
      backgroundColor: colors.surface.primary,
      borderRadius: variantCfg.borderRadius,
      maxWidth: typeof containerSize.maxWidth === 'number' ? containerSize.maxWidth : undefined,
      width: typeof containerSize.width === 'number' ? containerSize.width : parseInt(containerSize.width as string, 10) || '100%',
      maxHeight: variant === 'full-screen' ? '100%' : '90%',
      overflow: 'hidden',
      flexDirection: 'column',
      ...(variantCfg.align === 'stretch' ? { alignSelf: 'stretch' } : {}),
      ...(style as ViewStyle),
    };

    const handleBackdropPress = () => {
      if (closeOnOverlayPress) {
        close();
      }
    };

    return (
      <MotionView
        visible={visible}
        enterAnimation="none"
        exitAnimation="none"
        respectReducedMotion={false}
      >
        <Animated.View style={backdropStyle}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            onPress={handleBackdropPress}
            accessible={false}
          >
            <BlurView
              intensity={backdropBlur}
              style={StyleSheet.absoluteFill}
              tint="dark"
            />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(0,0,0,${backdropOpacity})` }]} />
          </TouchableOpacity>
        </Animated.View>

        <Animated.View
          style={[
            {
              flex: 1,
              justifyContent: variantCfg.justify as 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly',
              alignItems: variantCfg.align as 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline',
              padding: spacing.md,
              paddingBottom: keyboardHeight.value + spacing.md,
            },
            contentStyleAnimated,
          ]}
        >
          <Animated.View ref={contentRef} style={contentContainerStyle}>
            {/* Header */}
            {!hideHeader && (title || showCloseButton || headerActions) && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: spacing.lg,
                  paddingVertical: spacing.md,
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border.secondary as string as string,
                }}
              >
                {title && (
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: colors.text.primary,
                        fontSize: 18,
                        fontWeight: '700',
                        letterSpacing: 0.2,
                      }}
                      accessibilityRole="header"
                    >
                      {title}
                    </Text>
                    {subtitle && (
                      <Text
                        style={{
                          color: colors.text.secondary,
                          fontSize: 14,
                          marginTop: 2,
                        }}
                      >
                        {subtitle}
                      </Text>
                    )}
                  </View>
                )}

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                  {headerActions}
                  {showCloseButton && (
                    <TouchableOpacity
                      ref={closeButtonRef}
                      onPress={close}
                      style={{
                        padding: spacing.sm,
                        borderRadius: radius.md,
                        backgroundColor: colors.surface.tertiary,
                      }}
                      accessible={true}
                      accessibilityRole="button"
                      accessibilityLabel="Close modal"
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text style={{ fontSize: 20, color: colors.text.secondary, lineHeight: 20 }}>×</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}

            {/* Content */}
            <View
              style={{
                flex: 1,
                paddingHorizontal: spacing.lg,
                paddingVertical: spacing.md,
                maxHeight: variant === 'full-screen' ? '100%' : undefined,
              }}
            >
              {children}
            </View>

            {/* Footer */}
            {footer && (
              <View
                style={{
                  paddingHorizontal: spacing.lg,
                  paddingVertical: spacing.md,
                  borderTopWidth: 1,
                  borderTopColor: colors.border.secondary as string as string,
                  flexDirection: 'row',
                  justifyContent: 'flex-end',
                  gap: spacing.sm,
                }}
              >
                {footer}
              </View>
            )}
          </Animated.View>
        </Animated.View>
      </MotionView>
    );
  }
);

MotionModal.displayName = 'MotionModal';

// Confirmation Modal helper
export interface ConfirmationModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'primary' | 'warning';
  loading?: boolean;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'primary',
  loading = false,
}) => {
  const confirmVariant = variant === 'danger' ? 'danger' : variant === 'warning' ? 'danger' : 'primary';

  return (
    <MotionModal
      visible={visible}
      onClose={onClose}
      title={title}
      size="sm"
      showCloseButton={false}
      footer={
        <>
          <MotionButton
            title={cancelText}
            variant="ghost"
            size="md"
            onPress={onClose}
            disabled={loading}
          />
          <MotionButton
            title={confirmText}
            variant={confirmVariant}
            size="md"
            onPress={onConfirm}
            loading={loading}
          />
        </>
      }
    >
      <Text style={{ color: colors.text.secondary, fontSize: 16, lineHeight: 24, textAlign: 'center' }}>
        {message}
      </Text>
    </MotionModal>
  );
};

export { MotionModal };