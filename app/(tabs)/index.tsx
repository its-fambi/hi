import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen, ScreenHeader, SectionTitle } from '../../components/Screen';
import { AppButton } from '../../components/AppButton';
import { OutfitCard } from '../../components/OutfitCard';
import { ChallengeCard } from '../../components/ChallengeCard';
import { Empty } from '../../components/Empty';
import { outfitItems } from '../../components/ItemPicker';
import { useAuth } from '../../hooks/useAuth';
import { useCloset } from '../../hooks/useCloset';
import { useOutfits } from '../../hooks/useOutfits';
import { aiOutfit, missingCategories } from '../../services/stylist';
import { listMyChallenges } from '../../services/challengeService';
import { Challenge } from '../../types/challenge';
import { dayNumber, seededRng } from '../../lib/utils';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';

export default function HomeScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const { items, refresh: refreshCloset } = useCloset();
  const { outfits, refresh: refreshOutfits } = useOutfits();
  const [challenges, setChallenges] = useState<Challenge[]>([]);

  useFocusEffect(
    useCallback(() => {
      refreshCloset();
      refreshOutfits();
      listMyChallenges().then(setChallenges).catch(() => {});
    }, [refreshCloset, refreshOutfits]),
  );

  const daily = useMemo(
    () => (items.length && missingCategories(items).length === 0 ? aiOutfit(items, { occasion: 'casual' }, seededRng(dayNumber())) : null),
    [items],
  );

  return (
    <Screen>
      <LinearGradient colors={[colors.violet, '#4C2A9E']} style={styles.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <Text style={styles.brand}>CLOSET ROULETTE</Text>
        <Text style={styles.welcome}>Welcome back{profile ? `, ${profile.username}` : ''}.</Text>
        <Text style={styles.heroSub}>What are we wearing today?</Text>
        <AppButton title="SPIN THE ROULETTE" variant="ghost" onPress={() => router.push('/roulette')} style={{ marginTop: spacing.md }} />
      </LinearGradient>

      <SectionTitle>Daily inspiration</SectionTitle>
      {daily ? (
        <OutfitCard
          title="Today's pick"
          subtitle={daily.notes[0] ?? 'A fresh combination from your closet.'}
          items={daily.items}
          onPress={() => router.push('/roulette')}
        />
      ) : (
        <Empty
          title="Build your closet first"
          text="Add at least one top, one bottom and one pair of shoes to unlock daily outfits."
          actionLabel="Add clothing"
          onAction={() => router.push('/add-item')}
        />
      )}

      <SectionTitle>Recently saved outfits</SectionTitle>
      {outfits.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.md }}>
          {outfits.slice(0, 6).map((o) => (
            <OutfitCard key={o.id} width={220} title={o.name} items={outfitItems(o, items)} onPress={() => router.push(`/outfit/${o.id}`)} />
          ))}
        </ScrollView>
      ) : (
        <Empty title="Nothing saved yet" text="Spin the roulette and save the outfits you love." />
      )}

      <SectionTitle>Fashion challenges</SectionTitle>
      {challenges.length ? (
        challenges.slice(0, 3).map((c) => <ChallengeCard key={c.id} challenge={c} onPress={() => router.push(`/challenge/${c.id}`)} />)
      ) : (
        <Empty title="No challenges yet" text="Create one or join a friend's with an invite code." actionLabel="Go to Friends" onAction={() => router.push('/friends')} />
      )}

      <View style={{ marginTop: spacing.xl }}>
        <AppButton title={`OPEN MY CLOSET (${items.length})`} variant="ghost" onPress={() => router.push('/closet')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.lg, padding: spacing.xl },
  brand: { color: colors.ivory, fontSize: 12, fontWeight: '800', letterSpacing: 3, opacity: 0.85 },
  welcome: { color: colors.ivory, fontSize: 26, fontWeight: '800', marginTop: spacing.md },
  heroSub: { color: colors.ivory, opacity: 0.85, marginTop: 4 },
});
