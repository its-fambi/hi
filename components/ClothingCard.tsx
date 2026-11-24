import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Heart, Shirt } from 'lucide-react-native';
import { ClothingItem } from '../types/clothing';
import { colors } from '../constants/colors';
import { colorHex } from '../constants/categories';
import { radius, spacing } from '../constants/spacing';

export function ClothingCard({ item, onPress, onFavorite }: { item: ClothingItem; onPress?: () => void; onFavorite?: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.imageWrap}>
        {item.image_url ? <Image source={{ uri: item.image_url }} style={styles.image} /> : <Shirt color={colors.muted} size={40} />}
        {onFavorite ? (
          <Pressable onPress={onFavorite} style={styles.fav} hitSlop={8}>
            <Heart size={18} color={item.is_favorite ? colors.violet : colors.ivory} fill={item.is_favorite ? colors.violet : 'transparent'} />
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
      <View style={styles.dots}>
        {item.colors.slice(0, 5).map((c) => (
          <View key={c} style={[styles.dot, { backgroundColor: colorHex(c) }]} />
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { width: '48%', marginBottom: spacing.lg, backgroundColor: colors.graphite, borderRadius: radius.lg, padding: spacing.sm, borderWidth: 1, borderColor: colors.border.primary },
  imageWrap: { aspectRatio: 3 / 4, borderRadius: radius.md, backgroundColor: colors.graphiteLight, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  fav: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(16,16,20,0.6)', borderRadius: 20, padding: 6 },
  name: { color: colors.ivory, fontWeight: '600', marginTop: spacing.sm, marginHorizontal: 4 },
  dots: { flexDirection: 'row', margin: 4, marginBottom: 2 },
  dot: { width: 12, height: 12, borderRadius: 6, marginRight: 4, borderWidth: 1, borderColor: colors.border.primary },
});
