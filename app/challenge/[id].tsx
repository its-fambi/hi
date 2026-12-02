import React, { useCallback, useState } from 'react';
import { Image, Share, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Screen, ScreenHeader, SectionTitle } from '../../components/Screen';
import { AppButton } from '../../components/AppButton';
import { Empty } from '../../components/Empty';
import { OutfitCard } from '../../components/OutfitCard';
import { outfitItems } from '../../components/ItemPicker';
import { useAuth } from '../../hooks/useAuth';
import { useCloset } from '../../hooks/useCloset';
import { useOutfits } from '../../hooks/useOutfits';
import { castVote, closeChallenge, getChallengeDetail, removeVote, submitOutfit } from '../../services/challengeService';
import { ChallengeDetail } from '../../types/challenge';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';
import { confirmAction, errMsg, notify } from '../../lib/utils';

export default function ChallengeScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { items, refresh: refreshCloset } = useCloset();
  const { outfits, refresh: refreshOutfits } = useOutfits();
  const [detail, setDetail] = useState<ChallengeDetail | null>(null);
  const [caption, setCaption] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user || !id) return;
    try { setDetail(await getChallengeDetail(id, user.id)); setError(null); }
    catch (e) { setError(errMsg(e)); }
  }, [user, id]);

  useFocusEffect(useCallback(() => { load(); refreshCloset(); refreshOutfits(); }, [load, refreshCloset, refreshOutfits]));

  if (error) return <Screen><ScreenHeader title="Challenge" /><Empty title="Could not load" text={error} actionLabel="Back" onAction={() => router.back()} /></Screen>;
  if (!detail || !user) return <Screen><ScreenHeader title="Loading…" /></Screen>;

  const { challenge, members, submissions, imageUrls } = detail;
  const open = challenge.status === 'open';
  const isCreator = challenge.creator_id === user.id;
  const mine = submissions.find((s) => s.user_id === user.id);
  const ranked = open ? submissions : [...submissions].sort((a, b) => b.votes - a.votes);

  const share = async () => {
    const message = `Join my Closet Roulette challenge "${challenge.title}"! Invite code: ${challenge.invite_code}`;
    try { await Share.share({ message }); } catch { notify('Invite code', challenge.invite_code); }
  };

  const submit = async (outfitId: string) => {
    const o = outfits.find((x) => x.id === outfitId);
    if (!o) return;
    try { await submitOutfit(challenge.id, user.id, outfitItems(o, items), caption.trim()); setCaption(''); await load(); }
    catch (e) { notify('Could not submit', errMsg(e)); }
  };

  const toggleVote = async (sid: string, voted: boolean) => {
    try { if (voted) await removeVote(sid, user.id); else await castVote(sid, user.id); await load(); }
    catch (e) { notify('Could not vote', errMsg(e)); }
  };

  const close = async () => {
    if (!(await confirmAction('Close challenge?', 'Voting stops and results are final.'))) return;
    try { await closeChallenge(challenge.id); await load(); } catch (e) { notify('Could not close', errMsg(e)); }
  };

  return (
    <Screen>
      <ScreenHeader title={challenge.title} subtitle={`${challenge.mode === 'battle' ? 'Battle' : 'Group'} • ${open ? 'Open' : 'Closed'} • ${members.length} player${members.length === 1 ? '' : 's'}`} right={<Pressable onPress={() => router.back()}><Text style={{ color: colors.lightViolet, fontWeight: '700' }}>Back</Text></Pressable>} />

      {challenge.rule || challenge.description ? (
        <View style={styles.rule}>
          {challenge.rule ? <Text style={styles.ruleText}>{challenge.rule}</Text> : null}
          {challenge.description ? <Text style={styles.desc}>{challenge.description}</Text> : null}
        </View>
      ) : null}

      <View style={styles.code}>
        <View>
          <Text style={styles.codeLabel}>INVITE CODE</Text>
          <Text style={styles.codeText}>{challenge.invite_code}</Text>
        </View>
        <AppButton title="SHARE" variant="ghost" onPress={share} />
      </View>
      <Text style={styles.members}>Players: {members.map((m) => m.username).join(', ')}</Text>

      {open && !mine ? (
        <>
          <SectionTitle>Submit an outfit</SectionTitle>
          <TextInput style={styles.input} value={caption} onChangeText={setCaption} placeholder="Caption (optional)" placeholderTextColor={colors.muted} />
          {outfits.length ? (
            <View style={{ gap: spacing.md, marginTop: spacing.md }}>
              {outfits.slice(0, 10).map((o) => (
                <View key={o.id}>
                  <OutfitCard title={o.name} items={outfitItems(o, items)} />
                  <AppButton title="SUBMIT THIS OUTFIT" variant="ghost" onPress={() => submit(o.id)} style={{ marginTop: spacing.sm }} />
                </View>
              ))}
            </View>
          ) : (
            <View style={{ marginTop: spacing.md }}>
              <Empty title="Save an outfit first" text="Spin the roulette, save an outfit you like, then come back to submit it." actionLabel="Go to Roulette" onAction={() => router.push('/roulette')} />
            </View>
          )}
        </>
      ) : null}

      <SectionTitle>{open ? 'Submissions' : 'Results'}</SectionTitle>
      {ranked.length ? ranked.map((s, idx) => (
        <View key={s.id} style={[styles.sub, !open && idx === 0 && s.votes > 0 && { borderColor: colors.violet }]}>
          <Text style={styles.subUser}>{!open && idx === 0 && s.votes > 0 ? '🏆 ' : !open ? `${idx + 1}. ` : ''}{s.username}{s.user_id === user.id ? ' (you)' : ''}</Text>
          <View style={styles.thumbs}>
            {s.items.map((it, i) => (
              <View key={i} style={styles.thumb}>
                {it.image_path && imageUrls[it.image_path] ? <Image source={{ uri: imageUrls[it.image_path] }} style={{ width: '100%', height: '100%' }} /> : <Text style={{ color: colors.muted, fontSize: 10, padding: 4 }}>{it.name}</Text>}
              </View>
            ))}
          </View>
          {s.caption ? <Text style={styles.caption}>{s.caption}</Text> : null}
          <View style={styles.voteRow}>
            <Text style={styles.votes}>{s.votes} vote{s.votes === 1 ? '' : 's'}</Text>
            {open && s.user_id !== user.id ? <AppButton title={s.voted ? 'VOTED' : 'VOTE'} variant={s.voted ? 'ghost' : 'primary'} onPress={() => toggleVote(s.id, s.voted)} style={{ minWidth: 100 }} /> : null}
          </View>
        </View>
      )) : <Empty title="No submissions yet" text="Be the first to show your look." />}

      {open && isCreator ? <AppButton title="CLOSE CHALLENGE & REVEAL RESULTS" variant="danger" onPress={close} style={{ marginTop: spacing.xl }} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  rule: { backgroundColor: colors.graphite, borderRadius: radius.md, padding: spacing.lg, borderLeftWidth: 4, borderLeftColor: colors.violet },
  ruleText: { color: colors.ivory, fontSize: 16, fontWeight: '700' },
  desc: { color: colors.muted, marginTop: 6 },
  code: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.graphite, borderRadius: radius.md, padding: spacing.lg, marginTop: spacing.md, borderWidth: 1, borderColor: colors.border.primary },
  codeLabel: { color: colors.muted, fontSize: 10, letterSpacing: 1.5, fontWeight: '700' },
  codeText: { color: colors.lightViolet, fontSize: 26, fontWeight: '900', letterSpacing: 4 },
  members: { color: colors.muted, marginTop: spacing.sm, fontSize: 12 },
  input: { backgroundColor: colors.graphite, color: colors.ivory, borderRadius: radius.md, padding: 14, borderWidth: 1, borderColor: colors.border.primary },
  sub: { backgroundColor: colors.graphite, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border.primary },
  subUser: { color: colors.ivory, fontWeight: '700', marginBottom: spacing.sm },
  thumbs: { flexDirection: 'row', gap: 6 },
  thumb: { flex: 1, aspectRatio: 3 / 4, borderRadius: radius.sm, backgroundColor: colors.graphiteLight, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  caption: { color: colors.muted, marginTop: spacing.sm },
  voteRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md },
  votes: { color: colors.lightViolet, fontWeight: '700' },
});
