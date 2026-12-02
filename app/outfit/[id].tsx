import React, { useCallback } from 'react';
import { Pressable, Text } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Screen, ScreenHeader, SectionTitle } from '../../components/Screen';
import { AppButton } from '../../components/AppButton';
import { ClothingCard } from '../../components/ClothingCard';
import { Empty } from '../../components/Empty';
import { outfitItems } from '../../components/ItemPicker';
import { useCloset } from '../../hooks/useCloset';
import { useOutfits } from '../../hooks/useOutfits';
import { deleteOutfit } from '../../services/outfitService';
import { markWorn } from '../../services/closetService';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { confirmAction, errMsg, notify } from '../../lib/utils';
import { View } from 'react-native';

export default function OutfitDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items, refresh: refreshCloset } = useCloset();
  const { outfits, refresh: refreshOutfits } = useOutfits();
  useFocusEffect(useCallback(() => { refreshCloset(); refreshOutfits(); }, [refreshCloset, refreshOutfits]));

  const outfit = outfits.find((o) => o.id === id);
  if (!outfit) return <Screen><ScreenHeader title="Outfit" right={<Pressable onPress={() => router.back()}><Text style={{ color: colors.lightViolet }}>Back</Text></Pressable>} /><Empty title="Not found" text="This outfit may have been deleted." /></Screen>;
  const list = outfitItems(outfit, items);

  const remove = async () => {
    if (!(await confirmAction('Delete outfit?', 'This cannot be undone.'))) return;
    try { await deleteOutfit(outfit.id); router.back(); } catch (e) { notify('Could not delete', errMsg(e)); }
  };

  return (
    <Screen>
      <ScreenHeader title={outfit.name} subtitle={outfit.occasion ? `For: ${outfit.occasion}` : undefined} right={<Pressable onPress={() => router.back()}><Text style={{ color: colors.lightViolet, fontWeight: '700' }}>Back</Text></Pressable>} />
      <SectionTitle>Pieces</SectionTitle>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        {list.map((i) => <ClothingCard key={i.id} item={i} />)}
      </View>
      <AppButton title="I WORE IT TODAY" onPress={async () => { try { await markWorn(list); notify('Logged'); refreshCloset(); } catch (e) { notify('Failed', errMsg(e)); } }} style={{ marginTop: spacing.md }} />
      <AppButton title="DELETE OUTFIT" variant="danger" onPress={remove} style={{ marginTop: spacing.md }} />
    </Screen>
  );
}
