import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { Screen, ScreenHeader } from '../../components/Screen';
import { ClothingCard } from '../../components/ClothingCard';
import { Chip } from '../../components/Chip';
import { Empty } from '../../components/Empty';
import { AppButton } from '../../components/AppButton';
import { useCloset } from '../../hooks/useCloset';
import { CATEGORIES, CATEGORY_LABELS } from '../../constants/categories';
import { Category } from '../../types/clothing';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';

export default function ClosetScreen() {
  const router = useRouter();
  const { items, loading, error, refresh, toggleFavorite } = useCloset();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [favOnly, setFavOnly] = useState(false);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (category !== 'all' && i.category !== category) return false;
      if (favOnly && !i.is_favorite) return false;
      if (!q) return true;
      return [i.name, ...i.colors, ...i.style_tags].some((s) => s.toLowerCase().includes(q));
    });
  }, [items, query, category, favOnly]);

  return (
    <Screen scroll={false}>
      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              title="My Closet"
              subtitle={`${items.length} piece${items.length === 1 ? '' : 's'}`}
              right={<AppButton title="ADD" onPress={() => router.push('/add-item')} style={{ minWidth: 90 }} />}
            />
            <TextInput style={styles.search} placeholder="Search name, colour or style" placeholderTextColor={colors.muted} value={query} onChangeText={setQuery} />
            <View style={styles.chips}>
              <Chip label="All" active={category === 'all'} onPress={() => setCategory('all')} />
              {CATEGORIES.map((c) => (
                <Chip key={c} label={CATEGORY_LABELS[c]} active={category === c} onPress={() => setCategory(c)} />
              ))}
              <Chip label="♥ Favourites" active={favOnly} onPress={() => setFavOnly(!favOnly)} />
            </View>
            {error ? <Text style={{ color: colors.status.danger, marginBottom: spacing.md }}>{error}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          loading ? null : (
            <Empty
              title={items.length ? 'No matches' : 'Your closet is empty'}
              text={items.length ? 'Try a different search or filter.' : 'Photograph a few things you own to get started.'}
              actionLabel={items.length ? undefined : 'Add your first piece'}
              onAction={() => router.push('/add-item')}
            />
          )
        }
        renderItem={({ item }) => (
          <ClothingCard
            item={item}
            onFavorite={() => toggleFavorite(item)}
            onPress={() => router.push({ pathname: '/add-item', params: { id: item.id } })}
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { backgroundColor: colors.graphite, color: colors.ivory, borderRadius: radius.pill, paddingVertical: 12, paddingHorizontal: spacing.lg, borderWidth: 1, borderColor: colors.border.primary, marginBottom: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.sm },
});
