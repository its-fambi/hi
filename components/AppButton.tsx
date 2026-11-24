import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../constants/colors';
import { radius, spacing } from '../constants/spacing';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function AppButton({ title, onPress, variant = 'primary', loading, disabled, style }: Props) {
  const inactive = disabled || loading;
  const label = (
    <>
      {loading ? (
        <ActivityIndicator color={colors.ivory} />
      ) : (
        <Text style={[styles.text, variant === 'danger' && { color: colors.legacyDanger }, variant === 'ghost' && { color: colors.lightViolet }]}>
          {title}
        </Text>
      )}
    </>
  );
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [{ opacity: inactive ? 0.5 : pressed ? 0.85 : 1 }, style]}
    >
      {variant === 'primary' ? (
        <LinearGradient colors={[colors.violet, colors.lightViolet]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.base}>
          {label}
        </LinearGradient>
      ) : (
        <Pressable disabled style={[styles.base, styles.outline, variant === 'danger' && { borderColor: colors.legacyDanger }] as ViewStyle[]}>
          {label}
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingVertical: 14, paddingHorizontal: spacing.lg, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  outline: { borderWidth: 1, borderColor: colors.border.primary, backgroundColor: colors.graphite },
  text: { color: colors.ivory, fontWeight: '700', fontSize: 15, letterSpacing: 0.6 },
});
