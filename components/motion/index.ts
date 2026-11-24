/**
 * Motion Components - Export barrel
 * All motion-enhanced components in one place
 */

export { MotionView } from './MotionView';
export type { MotionViewProps } from './MotionView';

export { MotionButton } from './MotionButton';
export type { MotionButtonProps } from './MotionButton';

export { MotionCard, Skeleton } from './MotionCard';
export type { MotionCardProps, MotionCardAction, SkeletonProps } from './MotionCard';

export { MotionModal, ConfirmationModal } from './MotionModal';
export type { MotionModalProps, MotionModalRef, ConfirmationModalProps } from './MotionModal';

export { MotionTabBar, SegmentedControl } from './MotionTabBar';
export type { MotionTabBarProps, TabBarItem, SegmentedControlProps } from './MotionTabBar';

export {
  ToastProvider,
  useToast,
  useToastHelpers,
  toast,
  setToastContext,
} from './Toast';
export type {
  ToastOptions,
  ToastVariant,
  ToastPosition,
  ToastAction,
  ToastContextValue,
} from './Toast';

// Re-export motion constants
export * from '../../constants/motion';
export * from '../../constants/colors';
export * from '../../constants/spacing';
export * from '../../constants/typography';
export { useReducedMotion, useReducedMotionValue } from '../../hooks/useReducedMotion';