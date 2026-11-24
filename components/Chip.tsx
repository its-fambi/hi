import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../constants/colors';
import { radius, spacing } from '../constants/spacing';

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.active]}>
      <Text style={[styles.text, active && { color: colors.text.onBrand }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.surface.secondary, borderWidth: 1, borderColor: colors.border.primary, marginRight: 8, marginBottom: 8 },
  active: { backgroundColor: colors.interactive.primary, borderColor: colors.interactive.primary },
  text: { color: colors.text.secondary, fontWeight: '600', fontSize: 13, textTransform: 'capitalize' },
});
