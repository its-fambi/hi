/**
 * MotionTabBar - Animated tab bar with spring-driven indicator, haptic feedback, and badge support
 * Replaces default tab bar with motion-enhanced interactions
 */

import React, { useMemo, useCallback, useRef, useEffect } from 'react';
import { View, ViewStyle, StyleProp, Text, TextStyle, TouchableOpacity, Platform, Keyboard } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useDerivedValue,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import HapticFeedback from 'react-native-haptic-feedback';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { colors } from '../../constants/colors';
import { springPresets, reducedMotion, haptics, delay } from '../../constants/motion';
import { radius, spacing } from '../../constants/spacing';
import { typography } from '../../constants/typography';

// Fix for measure callback types
interface MeasureCallback {
  (x: number, y: number, width: number, height: number, pageX: number, pageY: number): void;
}

export interface TabBarItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  activeIcon?: React.ReactNode;
  badge?: string | number;
  accessible?: boolean;
  accessibilityLabel?: string;
}

export interface MotionTabBarProps {
  tabs: TabBarItem[];
  activeTab: string;
  onTabPress: (key: string) => void;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  tabStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  activeTintColor?: string;
  inactiveTintColor?: string;
  indicatorStyle?: StyleProp<ViewStyle>;
  showLabels?: boolean;
  labelPosition?: 'below' | 'beside' | 'none';
  variant?: 'standard' | 'pill' | 'floating' | 'minimal';
  hapticFeedback?: boolean;
  keyboardHidesTabBar?: boolean;
}

interface VariantConfig {
  height: number;
  paddingHorizontal: number;
  paddingBottom: number;
  backgroundColor: string;
  borderTopWidth: number;
  borderTopColor?: string;
  indicatorBorderRadius: number;
  containerBg?: string;
  containerBorderRadius?: number;
  containerMargin?: number;
  containerShadow?: boolean;
}

const variantConfig: Record<'standard' | 'pill' | 'floating' | 'minimal', VariantConfig> = {
  standard: {
    height: 84,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface.primary,
    borderTopWidth: 1,
    borderTopColor: colors.border.primary as string,
    indicatorBorderRadius: radius.md,
  },
  pill: {
    height: 72,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    indicatorBorderRadius: radius.pill,
    containerBg: colors.surface.secondary,
    containerBorderRadius: radius.xl,
    containerMargin: spacing.md,
  },
  floating: {
    height: 72,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg + 20, // Safe area
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    indicatorBorderRadius: radius.pill,
    containerBg: colors.surface.primary,
    containerBorderRadius: radius.xl,
    containerMargin: spacing.lg,
    containerShadow: true,
  },
  minimal: {
    height: 60,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    indicatorBorderRadius: radius.md,
  },
};

const MotionTabBar: React.FC<MotionTabBarProps> = ({
  tabs,
  activeTab,
  onTabPress,
  style,
  contentStyle,
  tabStyle,
  labelStyle,
  activeTintColor = colors.interactive.primary,
  inactiveTintColor = colors.text.tertiary,
  indicatorStyle,
  showLabels = true,
  labelPosition = 'below',
  variant = 'standard',
  hapticFeedback = true,
  keyboardHidesTabBar = true,
}) => {
  const { reduceMotion } = useReducedMotion();
  const tabsRef = useRef<(React.ElementRef<typeof TouchableOpacity> | null)[]>([]);
  const indicatorWidth = useSharedValue(0);
  const indicatorLeft = useSharedValue(0);
  const activeIndex = useSharedValue(0);
  const pressIndex = useSharedValue(-1);
  const layoutMeasured = useSharedValue(false);

  const config = variantConfig[variant];
  const springConfig = reduceMotion ? reducedMotion.springOverrides : springPresets.tabIndicator;

  // Measure tab positions
  const measureTabs = useCallback(() => {
    if (tabsRef.current.length === 0) return;

    const activeTabRef = tabsRef.current[activeIndex.value];
    if (activeTabRef) {
      activeTabRef.measure((x: number, y: number, width: number, height: number, pageX: number, pageY: number) => {
        indicatorWidth.value = width;
        const firstRef = tabsRef.current[0];
        if (firstRef) {
          firstRef.measure((_: number, __: number, ___: number, ____: number, firstPageX: number) => {
            indicatorLeft.value = pageX - firstPageX;
          });
        }
        layoutMeasured.value = true;
      });
    }
  }, []);

  // Handle tab press
  const handleTabPress = useCallback(
    (index: number, key: string) => {
      if (key === activeTab) return;

      pressIndex.value = index;

      if (hapticFeedback && !reduceMotion) {
        HapticFeedback.trigger(haptics.selection, { enableVibrateFallback: true });
      }

      // Animate indicator
      const tabRef = tabsRef.current[index];
      if (tabRef) {
        tabRef.measure((x: number, y: number, width: number, height: number, pageX: number, pageY: number) => {
          const firstRef = tabsRef.current[0];
          if (firstRef) {
            firstRef.measure((_: number, __: number, ___: number, ____: number, firstPageX: number) => {
              indicatorWidth.value = withSpring(width, springConfig);
              indicatorLeft.value = withSpring(pageX - firstPageX, springConfig);
              activeIndex.value = withSpring(index, springConfig);
              runOnJS(onTabPress)(key);
            });
          }
        });
      } else {
        runOnJS(onTabPress)(key);
      }
    },
    [activeTab, hapticFeedback, reduceMotion, onTabPress, springConfig]
  );

  // Derived animated styles
  const indicatorAnimatedStyle = useAnimatedStyle(() => ({
    width: indicatorWidth.value,
    transform: [{ translateX: indicatorLeft.value }],
    opacity: layoutMeasured.value ? 1 : 0,
  }));

  const tabAnimatedStyle = (index: number) => useAnimatedStyle(() => {
    const isActive = activeIndex.value === index;
    const isPressing = pressIndex.value === index;

    // Scale on press
    const scale = isPressing ? 0.92 : 1;

    return {
      transform: [{ scale }],
    };
  });

  // Keyboard hiding
  useEffect(() => {
    if (!keyboardHidesTabBar || Platform.OS === 'web') return;

    const showSub = Keyboard.addListener('keyboardDidShow', () => {
      // Could animate tab bar out
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      // Could animate tab bar in
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [keyboardHidesTabBar]);

  // Measure on active tab change
  useEffect(() => {
    const newIndex = tabs.findIndex((t) => t.key === activeTab);
    if (newIndex !== -1 && newIndex !== activeIndex.value) {
      activeIndex.value = newIndex;
      measureTabs();
    }
  }, [activeTab, tabs, measureTabs]);

  const containerStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: config.height,
    paddingHorizontal: config.paddingHorizontal,
    paddingBottom: config.paddingBottom,
    backgroundColor: config.backgroundColor,
    borderTopWidth: config.borderTopWidth,
    borderTopColor: config.borderTopColor,
    ...(style as ViewStyle),
  };

  const innerContainerStyle: ViewStyle = variant === 'pill' || variant === 'floating' ? {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: config.containerBg ?? 'transparent',
    borderRadius: config.containerBorderRadius ?? 0,
    marginHorizontal: config.containerMargin ?? 0,
    marginBottom: variant === 'floating' ? spacing.md : 0,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    ...(config.containerShadow ? {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.15,
      shadowRadius: 20,
      elevation: 8,
    } : {}),
  } : {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  } as ViewStyle;

  const tabContainerStyle: ViewStyle = {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 60,
    paddingVertical: spacing.xs,
    ...(tabStyle as ViewStyle),
  };

  const iconContainerStyle: ViewStyle = {
    position: 'relative',
    paddingVertical: spacing.xs,
  };

  const labelContainerStyle: ViewStyle = {
    marginTop: labelPosition === 'below' ? spacing.xxs : 0,
    marginLeft: labelPosition === 'beside' ? spacing.xs : 0,
  };

  const indicatorContainerStyle: ViewStyle = {
    position: 'absolute',
    bottom: variant === 'standard' ? config.height - config.paddingBottom + 2 : undefined,
    top: variant !== 'standard' ? spacing.xs : undefined,
    left: 0,
    right: 0,
    height: variant === 'standard' ? 3 : undefined,
    borderRadius: config.indicatorBorderRadius,
    backgroundColor: colors.interactive.primary,
    ...(indicatorStyle as ViewStyle),
  };

  const badgeStyle: ViewStyle = {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 18,
    height: 18,
    borderRadius: radius.pill,
    backgroundColor: colors.status.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  };

  const badgeTextStyle: TextStyle = {
    color: colors.text.onBrand,
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 12,
  };

  return (
    <View style={containerStyle}>
      {variant === 'pill' || variant === 'floating' ? (
        <View style={innerContainerStyle}>
          <Animated.View style={indicatorContainerStyle}>
            <Animated.View style={indicatorAnimatedStyle} />
          </Animated.View>
          {renderTabs()}
        </View>
      ) : (
        <>
          <Animated.View style={indicatorContainerStyle}>
            <Animated.View style={indicatorAnimatedStyle} />
          </Animated.View>
          <View style={innerContainerStyle}>{renderTabs()}</View>
        </>
      )}
    </View>
  );

  function renderTabs() {
    return tabs.map((tab, index) => (
      <TouchableOpacity
        key={tab.key}
        ref={(el) => { tabsRef.current[index] = el; }}
        style={tabContainerStyle}
        onPress={() => handleTabPress(index, tab.key)}
        activeOpacity={1}
        accessible={tab.accessible !== false}
        accessibilityRole="tab"
        accessibilityState={{ selected: tab.key === activeTab }}
        accessibilityLabel={tab.accessibilityLabel || tab.label}
        testID={`tab-${tab.key}`}
      >
        <Animated.View style={tabAnimatedStyle(index)}>
          <View style={iconContainerStyle}>
            {tab.key === activeTab && tab.activeIcon ? tab.activeIcon : tab.icon}
            {(tab.badge !== undefined && tab.badge !== '' && tab.badge !== 0) && (
              <View style={badgeStyle}>
                <Text style={badgeTextStyle}>
                  {typeof tab.badge === 'number' && tab.badge > 99 ? '99+' : tab.badge}
                </Text>
              </View>
            )}
          </View>
          {showLabels && labelPosition !== 'none' && (
            <View style={labelContainerStyle}>
              <Text
                style={{
                  color: tab.key === activeTab ? activeTintColor : inactiveTintColor,
                  fontSize: 11,
                  fontWeight: tab.key === activeTab ? '700' : '500',
                  letterSpacing: 0.3,
                  textTransform: 'uppercase' as const,
                  ...(labelStyle as TextStyle),
                }}
              >
                {tab.label}
              </Text>
            </View>
          )}
        </Animated.View>
      </TouchableOpacity>
    ));
  }
}

// Segmented Control variant
export interface SegmentedControlProps {
  tabs: TabBarItem[];
  activeTab: string;
  onTabPress: (key: string) => void;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'outline' | 'filled';
}

export const SegmentedControl: React.FC<SegmentedControlProps> = ({
  tabs,
  activeTab,
  onTabPress,
  style,
  variant = 'default',
}) => {
  const { reduceMotion } = useReducedMotion();
  const indicatorLeft = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);
  const tabsRef = useRef<(React.ElementRef<typeof TouchableOpacity> | null)[]>([]);
  const springConfig = reduceMotion ? reducedMotion.springOverrides : springPresets.tabIndicator;

  const bgColor = variant === 'outline' ? 'transparent' : colors.surface.tertiary;
  const borderColor = variant === 'outline' ? colors.border.primary : 'transparent';
  const textColor = variant === 'filled' ? colors.text.primary : colors.text.secondary;
  const activeTextColor = variant === 'default' || variant === 'outline' ? colors.interactive.primary : colors.text.onBrand;
  const indicatorBg = variant === 'outline' ? 'transparent' : colors.interactive.primary;
  const indicatorBorder = variant === 'outline' ? { borderWidth: 2, borderColor: colors.interactive.primary } : {};

  useEffect(() => {
    const index = tabs.findIndex((t) => t.key === activeTab);
    if (index !== -1) {
      const tabRef = tabsRef.current[index];
      if (tabRef) {
        tabRef.measure((x: number, y: number, width: number, height: number, pageX: number, pageY: number) => {
          const firstRef = tabsRef.current[0];
          if (firstRef) {
            firstRef.measure((_: number, __: number, ___: number, ____: number, firstPageX: number) => {
              indicatorWidth.value = width;
              indicatorLeft.value = pageX - firstPageX;
            });
          }
        });
      }
    }
  }, [activeTab, tabs]);

  const handlePress = (index: number, key: string) => {
    if (key === activeTab) return;
    const tabRef = tabsRef.current[index];
    if (tabRef) {
      tabRef.measure((x: number, y: number, width: number, height: number, pageX: number, pageY: number) => {
        const firstRef = tabsRef.current[0];
        if (firstRef) {
          firstRef.measure((_: number, __: number, ___: number, ____: number, firstPageX: number) => {
            indicatorWidth.value = withSpring(width, springConfig);
            indicatorLeft.value = withSpring(pageX - firstPageX, springConfig);
            runOnJS(onTabPress)(key);
          });
        }
      });
    }
  };

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorLeft.value }],
    width: indicatorWidth.value,
  }));

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: bgColor,
        borderWidth: borderColor === 'transparent' ? 0 : 1,
        borderColor,
        borderRadius: radius.pill,
        padding: 4,
        ...(style as ViewStyle),
      }}
    >
      <Animated.View
        style={[
          {
            position: 'absolute',
            top: 4,
            bottom: 4,
            borderRadius: radius.pill,
            backgroundColor: indicatorBg,
            ...indicatorBorder,
          },
          indicatorStyle,
        ]}
      />
      {tabs.map((tab, index) => (
        <TouchableOpacity
          key={tab.key}
          ref={(el) => { tabsRef.current[index] = el; }}
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.xs,
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.md,
            borderRadius: radius.pill,
            zIndex: 1,
          }}
          onPress={() => handlePress(index, tab.key)}
          activeOpacity={1}
          accessible={true}
          accessibilityRole="tab"
          accessibilityState={{ selected: tab.key === activeTab }}
          accessibilityLabel={tab.label}
        >
          {tab.icon}
          <Text
            style={{
              color: tab.key === activeTab ? activeTextColor : textColor,
              fontSize: 14,
              fontWeight: tab.key === activeTab ? '600' : '500',
            }}
          >
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export { MotionTabBar };