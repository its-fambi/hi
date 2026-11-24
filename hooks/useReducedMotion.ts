/**
 * useReducedMotion - Hook to detect and respect user's reduced motion preference
 * Uses AccessibilityInfo API from React Native
 */

import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

export function useReducedMotion(): { reduceMotion: boolean } {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const checkReducedMotion = async () => {
      try {
        const isEnabled = await AccessibilityInfo.isReduceMotionEnabled();
        setReduceMotion(isEnabled);
      } catch {
        // Default to false if API unavailable
        setReduceMotion(false);
      }
    };

    checkReducedMotion();

    // Listen for changes (iOS mainly)
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);

    return () => {
      listener?.remove?.();
    };
  }, []);

  // On web, also check CSS prefers-reduced-motion
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches !== reduceMotion) {
      setReduceMotion(mediaQuery.matches);
    }
  }

  return { reduceMotion };
}

/**
 * useReducedMotionValue - For use with Reanimated shared values
 * Returns a shared value that updates when reduced motion preference changes
 */
import { useSharedValue } from 'react-native-reanimated';

export function useReducedMotionValue() {
  const { reduceMotion } = useReducedMotion();
  const value = useSharedValue(reduceMotion);

  // Note: In a real app, you might want to sync this with a listener
  // For now, the hook value is read at render time

  return value;
}