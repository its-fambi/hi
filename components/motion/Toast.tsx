/**
 * Toast System - Animated notifications with queue management, swipe-to-dismiss, and accessibility
 * Variants: default, success, error, warning, info, loading
 * Positions: top, bottom, center
 */

import React, { createContext, useContext, useState, useCallback, useRef, useEffect, useMemo, ReactNode } from 'react';
import {
  View,
  ViewStyle,
  StyleProp,
  Text,
  TextStyle,
  TouchableOpacity,
  StyleSheet,
  Platform,
  AccessibilityInfo,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { colors } from '../../constants/colors';
import { springPresets, reducedMotion, duration, easing, haptics, delay } from '../../constants/motion';
import { radius, spacing } from '../../constants/spacing';
import HapticFeedback from 'react-native-haptic-feedback';
import { MotionView } from './MotionView';
import { MotionButton } from './MotionButton';

// ============================================
// TYPES
// ============================================

export type ToastVariant = 'default' | 'success' | 'error' | 'warning' | 'info' | 'loading';
export type ToastPosition = 'top' | 'bottom' | 'center';

export interface ToastAction {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost' | 'danger';
}

export interface ToastOptions {
  id?: string;
  title: string;
  message?: string;
  variant?: ToastVariant;
  position?: ToastPosition;
  duration?: number; // 0 = persistent
  action?: ToastAction;
  dismissible?: boolean;
  icon?: ReactNode;
  onDismiss?: () => void;
  onPress?: () => void;
  // Accessibility
  accessibilityLabel?: string;
  accessibilityRole?: 'alert' | 'status';
}

export interface ToastInternal extends ToastOptions {
  id: string;
  createdAt: number;
}

export interface ToastContextValue {
  show: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
  update: (id: string, options: Partial<ToastOptions>) => void;
}

// ============================================
// CONSTANTS
// ============================================

const variantStyles = {
  default: { bg: colors.surface.secondary, border: colors.border.primary, iconColor: colors.text.brand },
  success: { bg: colors.status.successBg, border: colors.status.successBorder, iconColor: colors.status.success },
  error: { bg: colors.status.dangerBg, border: colors.status.dangerBorder, iconColor: colors.status.danger },
  warning: { bg: colors.status.warningBg, border: colors.status.warningBorder, iconColor: colors.status.warning },
  info: { bg: colors.status.infoBg, border: colors.status.infoBorder, iconColor: colors.status.info },
  loading: { bg: colors.surface.secondary, border: colors.border.primary, iconColor: colors.text.brand },
};

const positionConfig = {
  top: { justifyContent: 'flex-start' as const, paddingTop: spacing.lg + 44 }, // status bar
  bottom: { justifyContent: 'flex-end' as const, paddingBottom: spacing.lg + 34 }, // home indicator
  center: { justifyContent: 'center' as const, paddingTop: 0, paddingBottom: 0 },
};

const MAX_TOASTS = 3;
const DEFAULT_DURATION = 4000;
const SWIPE_DISMISS_THRESHOLD = 100;

// ============================================
// DEFAULT ICONS
// ============================================

const DefaultIcons: Record<ToastVariant, ReactNode> = {
  default: (
    <View style={{ width: 20, height: 20 }}>
      <Text style={{ fontSize: 16 }}>ℹ️</Text>
    </View>
  ),
  success: (
    <View style={{ width: 20, height: 20 }}>
      <Text style={{ fontSize: 16 }}>✅</Text>
    </View>
  ),
  error: (
    <View style={{ width: 20, height: 20 }}>
      <Text style={{ fontSize: 16 }}>❌</Text>
    </View>
  ),
  warning: (
    <View style={{ width: 20, height: 20 }}>
      <Text style={{ fontSize: 16 }}>⚠️</Text>
    </View>
  ),
  info: (
    <View style={{ width: 20, height: 20 }}>
      <Text style={{ fontSize: 16 }}>ℹ️</Text>
    </View>
  ),
  loading: (
    <Animated.View style={{ width: 20, height: 20 }}>
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          borderWidth: 2,
          borderColor: colors.text.brand,
          borderRightColor: 'transparent',
        }}
      />
    </Animated.View>
  ),
};

// ============================================
// CONTEXT
// ============================================

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

// ============================================
// TOAST COMPONENT
// ============================================

interface ToastProps {
  toast: ToastInternal & { action?: ToastAction };
  onDismiss: (id: string) => void;
  index: number;
  total: number;
  reduceMotion: boolean;
}

const Toast: React.FC<ToastProps> = ({ toast, onDismiss, index, total, reduceMotion }) => {
  const { reduceMotion: globalReduceMotion } = useReducedMotion();
  const shouldReduce = globalReduceMotion || reduceMotion;

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(shouldReduce ? 0 : (toast.position === 'top' ? -100 : toast.position === 'bottom' ? 100 : 0));
  const opacity = useSharedValue(shouldReduce ? 1 : 0);
  const scale = useSharedValue(shouldReduce ? 1 : 0.9);
  const isDismissing = useSharedValue(false);
  const dragOffset = useSharedValue(0);

  const v = variantStyles[toast.variant as ToastVariant];
  const posConfig = positionConfig[toast.position as ToastPosition];

  const springConfig = shouldReduce ? reducedMotion.springOverrides : springPresets.toastEnter;
  const exitConfig = shouldReduce ? reducedMotion.springOverrides : springPresets.toastExit;

  // Staggered entrance delay
  const staggerDelay = shouldReduce ? 0 : delay.stagger.normal * index;

  // Enter animation
  useEffect(() => {
    if (shouldReduce) {
      opacity.value = 1;
      translateY.value = 0;
      scale.value = 1;
      return;
    }

    opacity.value = withTiming(1, { duration: duration.normal, easing: easing.enter }, () => {});
    translateY.value = withSpring(0, springConfig);
    scale.value = withSpring(1, springConfig);
  }, [shouldReduce, springConfig]);

  // Exit animation
  const runExitAnimation = useCallback(
    (callback?: () => void) => {
      if (isDismissing.value) return;
      isDismissing.value = true;

      if (shouldReduce) {
        opacity.value = 0;
        runOnJS(() => callback?.())();
        return;
      }

      const exitDuration = duration.normal * 0.6;
      const direction = toast.position === 'top' ? -1 : toast.position === 'bottom' ? 1 : 0;

      opacity.value = withTiming(0, { duration: exitDuration, easing: easing.exit });
      translateY.value = withSpring(direction * 100, exitConfig);
      scale.value = withSpring(0.9, exitConfig, () => {
        runOnJS(() => callback?.())();
      });
    },
    [shouldReduce, toast.position, exitConfig]
  );

  // Auto-dismiss timer
  useEffect(() => {
    if (toast.duration !== 0 && (toast.duration ?? DEFAULT_DURATION) > 0) {
      const timer = setTimeout(() => {
        runExitAnimation(() => onDismiss(toast.id));
      }, toast.duration ?? DEFAULT_DURATION);
      return () => clearTimeout(timer);
    }
  }, [toast.duration, toast.id, runExitAnimation, onDismiss]);

  // Swipe to dismiss gesture
  const swipeGesture = Gesture.Pan()
    .enabled(!!toast.dismissible && !isDismissing.value)
    .onStart(() => {
      // onStart
    })
    .onUpdate((event) => {
      if (!toast.dismissible || isDismissing.value) return;

      const direction = toast.position === 'top' ? -1 : toast.position === 'bottom' ? 1 : 0;
      const dragY = event.translationY * direction;

      // Only dismiss on swipe in dismiss direction
      if ((direction === -1 && dragY < 0) || (direction === 1 && dragY > 0) || direction === 0) {
        dragOffset.value = dragY;
        translateY.value = dragY;
        opacity.value = interpolate(Math.abs(dragY), [0, SWIPE_DISMISS_THRESHOLD], [1, 0.5], Extrapolate.CLAMP);
      }
    })
    .onEnd(() => {
      if (!toast.dismissible || isDismissing.value) return;

      if (Math.abs(dragOffset.value) > SWIPE_DISMISS_THRESHOLD) {
        runExitAnimation(() => onDismiss(toast.id));
      } else {
        // Snap back
        translateY.value = withSpring(0, springConfig);
        opacity.value = withSpring(1, springConfig);
      }
      dragOffset.value = 0;
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  // Haptic on mount
  useEffect(() => {
    if (!shouldReduce) {
      HapticFeedback.trigger(
        toast.variant === 'error' ? haptics.error : toast.variant === 'success' ? haptics.success : haptics.light,
        { enableVibrateFallback: true }
      );
    }
    // Announce for screen readers
    if (toast.accessibilityLabel) {
      AccessibilityInfo.announceForAccessibility(toast.accessibilityLabel);
    }
  }, []);

  const containerStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: v.bg,
    borderWidth: 1,
    borderColor: v.border,
    borderRadius: radius.lg,
    minWidth: 280,
    maxWidth: '90%',
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
    ...shadowStyles[2],
  };

  const contentStyle: ViewStyle = {
    flex: 1,
    minWidth: 0,
  };

  const titleStyle: TextStyle = {
    color: colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
    marginBottom: toast.message ? spacing.xxs : 0,
  };

  const messageStyle: TextStyle = {
    color: colors.text.secondary,
    fontSize: 13,
    lineHeight: 18,
  };

  const actionButtonStyle: ViewStyle = {
    marginTop: spacing.sm,
    paddingVertical: spacing.xs,
  };

  return (
    <GestureDetector gesture={swipeGesture}>
      <Animated.View style={animatedStyle}>
        <MotionView
          visible={true}
          enterAnimation="none"
          exitAnimation="none"
          respectReducedMotion={false}
        >
          <TouchableOpacity
            style={containerStyle}
            onPress={toast.onPress}
            activeOpacity={0.9}
            accessible={true}
            accessibilityRole={toast.accessibilityRole === 'status' ? 'alert' : (toast.accessibilityRole ?? 'alert')}
            accessibilityLabel={toast.accessibilityLabel || `${toast.title}${toast.message ? `, ${toast.message}` : ''}`}
            accessibilityLiveRegion={toast.variant === 'error' ? 'assertive' : 'polite'}
          >
            {toast.icon || DefaultIcons[toast.variant as ToastVariant]}
            <View style={contentStyle}>
              <Text style={titleStyle}>{toast.title}</Text>
              {toast.message && <Text style={messageStyle}>{toast.message}</Text>}
              {toast.action && (
                <MotionButton
                  title={toast.action.label}
                  variant={toast.action.variant || 'ghost'}
                  size="sm"
                  onPress={() => {
                    toast.action?.onPress();
                    if (toast.dismissible) onDismiss(toast.id);
                  }}
                  style={actionButtonStyle}
                />
              )}
            </View>
            {toast.dismissible && (
              <TouchableOpacity
                onPress={() => runExitAnimation(() => onDismiss(toast.id))}
                style={{ padding: spacing.xxs, marginLeft: spacing.xs }}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Dismiss"
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={{ color: colors.text.tertiary, fontSize: 20, lineHeight: 20 }}>×</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        </MotionView>
      </Animated.View>
    </GestureDetector>
  );
};

// Shadow styles
const shadowStyles = {
  0: { shadowOpacity: 0, elevation: 0 },
  1: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  2: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 6 },
  3: { shadowColor: '#000', shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.2, shadowRadius: 24, elevation: 10 },
  4: { shadowColor: '#000', shadowOffset: { width: 0, height: 24 }, shadowOpacity: 0.25, shadowRadius: 32, elevation: 16 },
};


// ============================================
// TOAST PROVIDER
// ============================================

interface ToastProviderProps {
  children: ReactNode;
  maxToasts?: number;
  defaultDuration?: number;
  defaultPosition?: ToastPosition;
}

let toastIdCounter = 0;

export const ToastProvider: React.FC<ToastProviderProps> = ({
  children,
  maxToasts = MAX_TOASTS,
  defaultDuration = DEFAULT_DURATION,
  defaultPosition = 'bottom',
}) => {
  const [toasts, setToasts] = useState<ToastInternal[]>([]);
  const { reduceMotion } = useReducedMotion();

  const generateId = useCallback(() => `toast-${Date.now()}-${toastIdCounter++}`, []);

  const show = useCallback(
    (options: ToastOptions): string => {
      const id = options.id || generateId();
      const newToast: ToastInternal = {
        ...options,
        id,
        duration: options.duration ?? defaultDuration,
        position: options.position ?? defaultPosition,
        dismissible: options.dismissible ?? true,
        createdAt: Date.now(),
      };

      setToasts((prev) => {
        const updated = [...prev, newToast];
        // Limit max toasts
        if (updated.length > maxToasts) {
          return updated.slice(-maxToasts);
        }
        return updated;
      });

      return id;
    },
    [generateId, defaultDuration, defaultPosition, maxToasts]
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  const update = useCallback((id: string, options: Partial<ToastOptions>) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...options } : t))
    );
  }, []);

  const contextValue = useMemo(
    () => ({ show, dismiss, dismissAll, update }),
    [show, dismiss, dismissAll, update]
  );

  // Render toasts grouped by position
  const toastsByPosition = useMemo(() => {
    const grouped: Record<ToastPosition, ToastInternal[]> = {
      top: [],
      bottom: [],
      center: [],
    };
    toasts.forEach((t) => {
      const pos = t.position ?? 'bottom';
      grouped[pos].push(t);
    });
    return grouped;
  }, [toasts]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {/* Top toasts */}
      <View
        style={[
          StyleSheet.absoluteFill,
          { pointerEvents: 'none', zIndex: 9999 },
          positionConfig.top,
        ]}
      >
        {toastsByPosition.top.map((toast, index) => (
          <View key={toast.id} style={{ pointerEvents: 'auto', width: '100%' }}>
            <Toast toast={toast} onDismiss={dismiss} index={index} total={toastsByPosition.top.length} reduceMotion={reduceMotion} />
          </View>
        ))}
      </View>

      {/* Center toasts */}
      <View
        style={[
          StyleSheet.absoluteFill,
          { pointerEvents: 'none', zIndex: 9999 },
          positionConfig.center,
        ]}
      >
        {toastsByPosition.center.map((toast, index) => (
          <View key={toast.id} style={{ pointerEvents: 'auto', width: '100%', alignItems: 'center' }}>
            <Toast toast={toast} onDismiss={dismiss} index={index} total={toastsByPosition.center.length} reduceMotion={reduceMotion} />
          </View>
        ))}
      </View>

      {/* Bottom toasts */}
      <View
        style={[
          StyleSheet.absoluteFill,
          { pointerEvents: 'none', zIndex: 9999 },
          positionConfig.bottom,
        ]}
      >
        {toastsByPosition.bottom.map((toast, index) => (
          <View key={toast.id} style={{ pointerEvents: 'auto', width: '100%' }}>
            <Toast toast={toast} onDismiss={dismiss} index={index} total={toastsByPosition.bottom.length} reduceMotion={reduceMotion} />
          </View>
        ))}
      </View>
    </ToastContext.Provider>
  );
};

// ============================================
// CONVENIENCE HOOKS
// ============================================

export const useToastHelpers = () => {
  const { show, dismiss, dismissAll, update } = useToast();

  const success = useCallback(
    (title: string, message?: string, options?: Partial<ToastOptions>) =>
      show({ title, message, variant: 'success', ...options }),
    [show]
  );

  const error = useCallback(
    (title: string, message?: string, options?: Partial<ToastOptions>) =>
      show({ title, message, variant: 'error', ...options }),
    [show]
  );

  const warning = useCallback(
    (title: string, message?: string, options?: Partial<ToastOptions>) =>
      show({ title, message, variant: 'warning', ...options }),
    [show]
  );

  const info = useCallback(
    (title: string, message?: string, options?: Partial<ToastOptions>) =>
      show({ title, message, variant: 'info', ...options }),
    [show]
  );

  const loading = useCallback(
    (title: string, message?: string, options?: Partial<ToastOptions>) =>
      show({ title, message, variant: 'loading', duration: 0, dismissible: false, ...options }),
    [show]
  );

  const dismissLoading = useCallback(
    (id: string) => dismiss(id),
    [dismiss]
  );

  return { show, dismiss, dismissAll, update, success, error, warning, info, loading, dismissLoading };
};

// ============================================
// STATIC METHODS (for non-hook usage)
// ============================================

let staticToastContext: ToastContextValue | null = null;

export const setToastContext = (context: ToastContextValue) => {
  staticToastContext = context;
};

export const toast = {
  show: (options: ToastOptions) => staticToastContext?.show(options) || '',
  dismiss: (id: string) => staticToastContext?.dismiss(id),
  dismissAll: () => staticToastContext?.dismissAll(),
  update: (id: string, options: Partial<ToastOptions>) => staticToastContext?.update(id, options),
  success: (title: string, message?: string, options?: Partial<ToastOptions>) =>
    staticToastContext?.show({ title, message, variant: 'success', ...options }) || '',
  error: (title: string, message?: string, options?: Partial<ToastOptions>) =>
    staticToastContext?.show({ title, message, variant: 'error', ...options }) || '',
  warning: (title: string, message?: string, options?: Partial<ToastOptions>) =>
    staticToastContext?.show({ title, message, variant: 'warning', ...options }) || '',
  info: (title: string, message?: string, options?: Partial<ToastOptions>) =>
    staticToastContext?.show({ title, message, variant: 'info', ...options }) || '',
  loading: (title: string, message?: string, options?: Partial<ToastOptions>) =>
    staticToastContext?.show({ title, message, variant: 'loading', duration: 0, dismissible: false, ...options }) || '',
};

export { ToastProvider as ToastContainer };