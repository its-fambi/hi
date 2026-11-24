import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Challenge } from '../types/challenge';
import { colors } from '../constants/colors';
import { radius, spacing } from '../constants/spacing';

export function ChallengeCard({ challenge, onPress }: { challenge: Challenge; onPress: () => void }) {
  const open = challenge.status === 'open';
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.top}>
        <Text style={styles.title} numberOfLines={1}>{challenge.title}</Text>
        <Text style={[styles.badge, { color: open ? colors.status.success : colors.text.tertiary }]}>{open ? 'OPEN' : 'CLOSED'}</Text>
      </View>
      <Text style={styles.rule} numberOfLines={2}>{challenge.rule || challenge.description || 'Free style'}</Text>
      <Text style={styles.meta}>{challenge.mode === 'battle' ? 'Battle' : 'Group'} • Code {challenge.invite_code}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface.secondary, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border.primary, marginBottom: spacing.md },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: colors.text.primary, fontWeight: '700', fontSize: 16, flex: 1, marginRight: 8 },
  badge: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  rule: { color: colors.text.secondary, marginTop: 6 },
  meta: { color: colors.text.brand, marginTop: 8, fontSize: 12, fontWeight: '600' },
});
