/**
 * Motion Design Tokens
 * Inspired by modern motion design principles (motionsites.ai style)
 * All animations use spring physics for natural, delightful feel
 */

import { Easing } from 'react-native-reanimated';

// ============================================
// DURATIONS
// ============================================
export const duration = {
  instant: 0,
  fast: 150,
  normal: 250,
  slow: 350,
  slower: 500,
  slowest: 700,
} as const;

// ============================================
// EASINGS
// ============================================
export const easing = {
  // Standard material-style easings (using cubic as base since quart/quint not in reanimated)
  standard: Easing.out(Easing.cubic),
  emphasized: Easing.out(Easing.cubic),
  decelerated: Easing.out(Easing.cubic),

  // Spring configs (used with withSpring)
  spring: {
    gentle: { damping: 20, stiffness: 150 },
    smooth: { damping: 18, stiffness: 180 },
    snappy: { damping: 15, stiffness: 200 },
    bouncy: { damping: 12, stiffness: 180 },
    stiff: { damping: 22, stiffness: 250 },
  },

  // Specific use cases
  enter: Easing.out(Easing.cubic),
  exit: Easing.in(Easing.cubic),
  press: Easing.out(Easing.quad),
  layout: Easing.out(Easing.cubic),
} as const;

// ============================================
// DELAYS (for staggered animations)
// ============================================
export const delay = {
  none: 0,
  xs: 50,
  sm: 100,
  md: 150,
  lg: 200,
  xl: 300,

  // Stagger increments
  stagger: {
    fast: 30,
    normal: 60,
    slow: 100,
  },
} as const;

// ============================================
// SPRING PRESETS
// ============================================
export const springPresets = {
  // UI element animations
  buttonPress: { damping: 8, stiffness: 300, mass: 0.8 },
  buttonRelease: { damping: 15, stiffness: 200 },
  cardHover: { damping: 20, stiffness: 150 },
  modalEnter: { damping: 22, stiffness: 180 },
  modalExit: { damping: 25, stiffness: 200 },
  toastEnter: { damping: 18, stiffness: 220 },
  toastExit: { damping: 25, stiffness: 300 },
  tabIndicator: { damping: 16, stiffness: 240 },
  fab: { damping: 14, stiffness: 180 },

  // List animations
  listItemEnter: { damping: 20, stiffness: 160 },
  listItemExit: { damping: 25, stiffness: 200 },
  listReorder: { damping: 18, stiffness: 200 },

  // Navigation
  screenEnter: { damping: 20, stiffness: 150 },
  screenExit: { damping: 22, stiffness: 180 },
  sharedElement: { damping: 18, stiffness: 180 },

  // Celebration
  confetti: { damping: 12, stiffness: 120 },
  achievement: { damping: 15, stiffness: 160 },
} as const;

// ============================================
// ANIMATION KEYS (for consistent references)
// ============================================
export const animationKeys = {
  // Global
  fadeIn: 'fadeIn',
  fadeOut: 'fadeOut',
  slideUp: 'slideUp',
  slideDown: 'slideDown',
  slideLeft: 'slideLeft',
  slideRight: 'slideRight',
  scaleIn: 'scaleIn',
  scaleOut: 'scaleOut',

  // Components
  buttonPress: 'buttonPress',
  cardPress: 'cardPress',
  modalBackdrop: 'modalBackdrop',
  modalContent: 'modalContent',
  toastSlide: 'toastSlide',
  tabIndicator: 'tabIndicator',
  navTransition: 'navTransition',

  // Specific
  rouletteSpin: 'rouletteSpin',
  cardFlip: 'cardFlip',
  confetti: 'confetti',
  shimmer: 'shimmer',
  pulse: 'pulse',
  shake: 'shake',
} as const;

// ============================================
// REDUCED MOTION
// ============================================
export const reducedMotion = {
  // When user prefers reduced motion, use these values
  durationMultiplier: 0.01, // Nearly instant
  springOverrides: { damping: 100, stiffness: 1000 }, // No bounce
  disableStagger: true,
  disableLayoutAnimations: true,
} as const;

// ============================================
// HAPTIC FEEDBACK PATTERNS
// ============================================
export const haptics = {
  light: 'impactLight',
  medium: 'impactMedium',
  heavy: 'impactHeavy',
  selection: 'selectionChanged',
  success: 'notificationSuccess',
  warning: 'notificationWarning',
  error: 'notificationError',
} as const;

export type Duration = keyof typeof duration;
export type EasingType = keyof typeof easing;
export type SpringPreset = keyof typeof springPresets;
export type HapticType = keyof typeof haptics;