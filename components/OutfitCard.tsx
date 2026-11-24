import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Shirt } from 'lucide-react-native';
import { ClothingItem } from '../types/clothing';
import { colors } from '../constants/colors';
import { radius, spacing } from '../constants/spacing';

export function OutfitCard({
  title, subtitle, items, onPress, width,
}: { title: string; subtitle?: string; items: ClothingItem[]; onPress?: () => void; width?: number }) {
  return (
    <Pressable onPress={onPress} style={[styles.card, width ? { width } : null]}>
      <View style={styles.row}>
        {items.slice(0, 4).map((i) => (
          <View key={i.id} style={styles.thumb}>
            {i.image_url ? <Image source={{ uri: i.image_url }} style={styles.img} /> : <Shirt color={colors.text.tertiary} size={20} />}
          </View>
        ))}
      </View>
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      {subtitle ? <Text style={styles.sub} numberOfLines={2}>{subtitle}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface.secondary, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border.primary },
  row: { flexDirection: 'row', gap: 6, marginBottom: spacing.sm },
  thumb: { flex: 1, aspectRatio: 3 / 4, borderRadius: radius.sm, backgroundColor: colors.surface.tertiary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  img: { width: '100%', height: '100%' },
  title: { color: colors.text.primary, fontWeight: '700' },
  sub: { color: colors.text.tertiary, fontSize: 12, marginTop: 2 },
});
