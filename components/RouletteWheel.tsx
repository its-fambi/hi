import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { Shirt } from 'lucide-react-native';
import { ClothingItem } from '../types/clothing';
import { CATEGORIES, CATEGORY_LABELS } from '../constants/categories';
import { colors } from '../constants/colors';
import { radius, spacing } from '../constants/spacing';

interface Props {
  final: ClothingItem[];
  pool: ClothingItem[];
  spinning: boolean;
  onSettled: () => void;
}

export function RouletteWheel({ final, pool, spinning, onSettled }: Props) {
  const slots = CATEGORIES.filter((c) => final.some((i) => i.category === c));
  return (
    <View style={styles.row}>
      {slots.map((c, idx) => (
        <Reel
          key={c}
          label={CATEGORY_LABELS[c]}
          pool={pool.filter((i) => i.category === c)}
          target={final.find((i) => i.category === c) as ClothingItem}
          spinning={spinning}
          stopAfter={900 + idx * 500}
          onStop={idx === slots.length - 1 ? onSettled : undefined}
        />
      ))}
    </View>
  );
}

function Reel({ label, pool, target, spinning, stopAfter, onStop }: {
  label: string; pool: ClothingItem[]; target: ClothingItem; spinning: boolean; stopAfter: number; onStop?: () => void;
}) {
  const [shown, setShown] = useState<ClothingItem>(target);
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!spinning) { setShown(target); return; }
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const start = Date.now();
    const tick = () => {
      if (!alive) return;
      const elapsed = Date.now() - start;
      if (elapsed >= stopAfter) {
        setShown(target);
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.08, duration: 140, useNativeDriver: true }),
          Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
        ]).start();
        onStop?.();
        return;
      }
      setShown(pool[Math.floor(Math.random() * pool.length)] ?? target);
      timer = setTimeout(tick, 70 + (elapsed / stopAfter) * 160);
    };
    tick();
    return () => { alive = false; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinning, target.id]);

  return (
    <Animated.View style={[styles.reel, { transform: [{ scale }], opacity: spinning ? 0.85 : 1 }]}>
      <View style={styles.imgWrap}>
        {shown.image_url ? <Image source={{ uri: shown.image_url }} style={styles.img} /> : <Shirt color={colors.muted} size={28} />}
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.name} numberOfLines={1}>{shown.name}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  reel: { flex: 1, backgroundColor: colors.graphite, borderRadius: radius.lg, padding: 6, borderWidth: 1, borderColor: colors.violet },
  imgWrap: { aspectRatio: 3 / 4, borderRadius: radius.md, backgroundColor: colors.graphiteLight, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  img: { width: '100%', height: '100%' },
  label: { color: colors.lightViolet, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', marginTop: 6, textAlign: 'center', letterSpacing: 0.8 },
  name: { color: colors.ivory, fontSize: 12, textAlign: 'center', marginBottom: 2 },
});
