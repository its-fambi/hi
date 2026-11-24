import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Screen, ScreenHeader, SectionTitle } from '../../components/Screen';
import { AppButton } from '../../components/AppButton';
import { Chip } from '../../components/Chip';
import { Empty } from '../../components/Empty';
import { RouletteWheel } from '../../components/RouletteWheel';
import { useAuth } from '../../hooks/useAuth';
import { useCloset } from '../../hooks/useCloset';
import { chaosOutfit, getStylist, missingCategories, randomOutfit, scoreOutfit } from '../../services/stylist';
import { saveOutfit } from '../../services/outfitService';
import { markWorn } from '../../services/closetService';
import { GeneratedOutfit, RouletteMode } from '../../types/outfit';
import { OCCASIONS, Occasion } from '../../constants/categories';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';
import { errMsg, notify } from '../../lib/utils';

const MODES: { id: RouletteMode; label: string; desc: string }[] = [
  { id: 'random', label: 'Random', desc: 'Pure luck. One spin, one outfit.' },
  { id: 'chaos', label: 'Chaos', desc: 'A random styling rule you have to obey.' },
  { id: 'ai', label: 'AI', desc: 'The stylist scores colours and occasion for you.' },
  { id: 'battle', label: 'Battle', desc: 'Challenge one friend to the same theme.' },
  { id: 'group', label: 'Group', desc: 'Host a challenge for a whole crew.' },
];

export default function RouletteScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, refresh } = useCloset();
  const [mode, setMode] = useState<RouletteMode>('random');
  const [occasion, setOccasion] = useState<Occasion>('casual');
  const [outfit, setOutfit] = useState<GeneratedOutfit | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [busy, setBusy] = useState(false);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const missing = missingCategories(items);
  const social = mode === 'battle' || mode === 'group';

  const spin = async () => {
    if (spinning) return;
    if (missing.length) return notify('Closet too small', `Add at least one: ${missing.join(', ')}.`);
    let result: GeneratedOutfit;
    if (mode === 'chaos') result = chaosOutfit(items);
    else if (mode === 'ai') result = await getStylist().suggest(items, { occasion });
    else {
      const picked = randomOutfit(items);
      result = { items: picked, mode, score: scoreOutfit(picked).score, notes: [] };
    }
    setOutfit(result);
    setSpinning(true);
  };

  const save = async () => {
    if (!user || !outfit) return;
    setBusy(true);
    try {
      const label = outfit.rule ? 'Chaos' : mode === 'ai' ? `AI ${occasion}` : 'Roulette';
      await saveOutfit(user.id, {
        name: `${label} • ${new Date().toLocaleDateString()}`,
        item_ids: outfit.items.map((i) => i.id),
        occasion: mode === 'ai' ? occasion : null,
      });
      notify('Saved', 'Find it on your Home screen and Profile.');
    } catch (e) {
      notify('Could not save', errMsg(e));
    } finally { setBusy(false); }
  };

  const wear = async () => {
    if (!outfit) return;
    try {
      await markWorn(outfit.items);
      await refresh();
      notify('Logged', 'Wear counts updated. Chaos mode will favour pieces you wear less.');
    } catch (e) { notify('Could not log', errMsg(e)); }
  };

  return (
    <Screen>
      <ScreenHeader title="Roulette" subtitle="Let your own closet surprise you" />
      <View style={styles.wrap}>
        {MODES.map((m) => <Chip key={m.id} label={m.label} active={mode === m.id} onPress={() => { setMode(m.id); setOutfit(null); }} />)}
      </View>
      <Text style={styles.desc}>{MODES.find((m) => m.id === mode)?.desc}</Text>

      {social ? (
        <View style={{ marginTop: spacing.lg }}>
          <Empty
            title={mode === 'battle' ? 'Battle a friend' : 'Group showdown'}
            text="Create a challenge, share the invite code, and everyone submits an outfit from their own closet. Votes decide the winner."
            actionLabel="Create challenge"
            onAction={() => router.push({ pathname: '/challenge/create', params: { mode } })}
          />
        </View>
      ) : (
        <>
          {mode === 'ai' && (
            <>
              <SectionTitle>Occasion</SectionTitle>
              <View style={styles.wrap}>{OCCASIONS.map((o) => <Chip key={o} label={o} active={occasion === o} onPress={() => setOccasion(o)} />)}</View>
            </>
          )}

          <View style={{ marginTop: spacing.lg }}>
            {outfit ? (
              <RouletteWheel final={outfit.items} pool={items} spinning={spinning} onSettled={() => setSpinning(false)} />
            ) : (
              <View style={styles.placeholder}>
                <Text style={{ color: colors.muted }}>{items.length ? 'Hit spin to reveal your outfit' : 'Add clothes to your closet first'}</Text>
              </View>
            )}
          </View>

          {!spinning && outfit?.rule ? (
            <View style={styles.rule}>
              <Text style={styles.ruleLabel}>CHALLENGE</Text>
              <Text style={styles.ruleText}>{outfit.rule}</Text>
            </View>
          ) : null}
          {!spinning && outfit && mode !== 'random' ? (
            <View style={{ marginTop: spacing.md }}>
              <Text style={styles.score}>Style score {outfit.score}/100</Text>
              {outfit.notes.map((n) => <Text key={n} style={styles.note}>• {n}</Text>)}
            </View>
          ) : null}

          <AppButton title={spinning ? 'SPINNING…' : outfit ? 'SPIN AGAIN' : 'SPIN'} onPress={spin} disabled={spinning} style={{ marginTop: spacing.lg }} />
          {!spinning && outfit ? (
            <View style={styles.actions}>
              <AppButton title="SAVE OUTFIT" variant="ghost" onPress={save} loading={busy} style={{ flex: 1 }} />
              <AppButton title="I WORE IT" variant="ghost" onPress={wear} style={{ flex: 1 }} />
            </View>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  desc: { color: colors.muted, marginTop: 4 },
  placeholder: { aspectRatio: 2, borderRadius: radius.lg, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.violet, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.graphite },
  rule: { backgroundColor: colors.graphite, borderRadius: radius.md, padding: spacing.lg, borderLeftWidth: 4, borderLeftColor: colors.violet, marginTop: spacing.lg },
  ruleLabel: { color: colors.lightViolet, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  ruleText: { color: colors.ivory, fontSize: 16, fontWeight: '600', marginTop: 4 },
  score: { color: colors.ivory, fontWeight: '700' },
  note: { color: colors.muted, marginTop: 4 },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
});
