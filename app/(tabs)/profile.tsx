import React, { useCallback, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { User, Settings } from 'lucide-react-native';
import { Screen, ScreenHeader, SectionTitle } from '../../components/Screen';
import { MotionView } from '../../components/motion/MotionView';
import { MotionCard } from '../../components/motion/MotionCard';
import { MotionButton } from '../../components/motion/MotionButton';
import { ChallengeCard } from '../../components/ChallengeCard';
import { OutfitCard } from '../../components/OutfitCard';
import { Empty } from '../../components/Empty';
import { outfitItems } from '../../components/ItemPicker';
import { useAuth } from '../../hooks/useAuth';
import { useCloset } from '../../hooks/useCloset';
import { useOutfits } from '../../hooks/useOutfits';
import { listMyChallenges } from '../../services/challengeService';
import { updateUsername, uploadAvatar } from '../../services/profileService';
import { Challenge } from '../../types/challenge';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';
import { typography } from '../../constants/typography';
import { errMsg, notify } from '../../lib/utils';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, profile, refreshProfile, signOut } = useAuth();
  const { items, refresh: refreshCloset } = useCloset();
  const { outfits, refresh: refreshOutfits } = useOutfits();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshCloset(); refreshOutfits(); refreshProfile();
      listMyChallenges().then(setChallenges).catch(() => {});
    }, [refreshCloset, refreshOutfits, refreshProfile]),
  );

  const points = profile?.points ?? 0;
  const achievements = [
    { t: 'First Thread', d: 'Add your first clothing item', ok: items.length >= 1 },
    { t: 'Wardrobe Builder', d: 'Add 10 items', ok: items.length >= 10 },
    { t: 'Stylist', d: 'Save your first outfit', ok: outfits.length >= 1 },
    { t: 'Social Butterfly', d: 'Join a challenge', ok: challenges.length >= 1 },
    { t: 'Crowd Favourite', d: 'Reach 50 points', ok: points >= 50 },
  ];

  const changeAvatar = async () => {
    if (!user) return;
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.5 });
    if (res.canceled) return;
    try { await uploadAvatar(user.id, res.assets[0].uri); await refreshProfile(); } catch (e) { notify('Upload failed', errMsg(e)); }
  };

  const saveName = async () => {
    if (!user || name.trim().length < 3) return notify('Usernames need at least 3 characters');
    setBusy(true);
    try { await updateUsername(user.id, name.trim()); setName(''); await refreshProfile(); notify('Username updated'); }
    catch (e) { notify('Could not update', errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <Screen>
      <ScreenHeader title="Profile" rightElement={
        <MotionButton
          title="Settings"
          variant="ghost"
          size="sm"
          leftIcon={<Settings color={colors.interactive.primary} size={18} />}
          onPress={() => router.push('/settings')}
        />
      } />

      <MotionView enterAnimation="fade" delay={0} respectReducedMotion={false} style={styles.top}>
        <Pressable onPress={changeAvatar} style={styles.avatar}>
          {profile?.avatar_url ? (
            <Image source={{ uri: profile.avatar_url }} style={{ width: '100%', height: '100%', borderRadius: 42 }} />
          ) : (
            <User color={colors.text.tertiary} size={36} />
          )}
        </Pressable>
        <View style={{ marginLeft: spacing.lg }}>
          <Text style={styles.username}>{profile?.username ?? '…'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <Text style={styles.link} onPress={changeAvatar}>Change photo</Text>
        </View>
      </MotionView>

      <MotionView enterAnimation="slideUp" delay={100} respectReducedMotion={false} style={styles.stats}>
        {[['Pieces', items.length], ['Outfits', outfits.length], ['Challenges', challenges.length], ['Points', points]].map(([l, v]) => (
          <MotionCard key={l as string} variant="elevated" style={styles.stat}>
            <Text style={styles.statNum}>{v}</Text>
            <Text style={styles.statLabel}>{l}</Text>
          </MotionCard>
        ))}
      </MotionView>

      <SectionTitle>Achievements</SectionTitle>
      {achievements.map((a) => (
        <MotionCard key={a.t} variant="outlined" style={[styles.ach, !a.ok && { opacity: 0.45 }]}>
          <Text style={styles.achT}>{a.ok ? '★ ' : '☆ '}{a.t}</Text>
          <Text style={styles.achD}>{a.d}</Text>
        </MotionCard>
      ))}

      <SectionTitle>Saved outfits</SectionTitle>
      {outfits.length ? (
        <View style={{ gap: spacing.md }}>
          {outfits.slice(0, 8).map((o) => <OutfitCard key={o.id} title={o.name} items={outfitItems(o, items)} onPress={() => router.push(`/outfit/${o.id}`)} />)}
        </View>
      ) : <Empty title="No saved outfits" text="Save one from the Roulette tab." />}

      <SectionTitle>Challenge history</SectionTitle>
      {challenges.length ? challenges.map((c) => <ChallengeCard key={c.id} challenge={c} onPress={() => router.push(`/challenge/${c.id}`)} />) : <Empty title="No challenges yet" text="Create or join one from the Friends tab." />}

      <SectionTitle>Account</SectionTitle>
      <MotionCard variant="outlined" style={styles.inputCard}>
        <TextInput
          style={styles.input}
          placeholder="New username"
          placeholderTextColor={colors.text.tertiary}
          autoCapitalize="none"
          value={name}
          onChangeText={setName}
        />
        <MotionButton
          title="Update Username"
          variant="primary"
          onPress={saveName}
          loading={busy}
          fullWidth
          style={{ marginTop: spacing.md }}
        />
        <MotionButton
          title="Sign Out"
          variant="ghost"
          onPress={signOut}
          fullWidth
          style={{ marginTop: spacing.sm }}
        />
      </MotionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.surface.secondary, borderWidth: 2, borderColor: colors.interactive.primary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  username: { ...typography.headlineMedium, color: colors.text.primary, fontWeight: '700' },
  email: { ...typography.bodySmall, color: colors.text.tertiary, marginTop: 2 },
  link: { ...typography.labelMedium, color: colors.interactive.primary, marginTop: 6, fontWeight: '600' },
  stats: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  stat: { flex: 1, padding: spacing.md, alignItems: 'center' },
  statNum: { ...typography.headlineLarge, color: colors.interactive.primary, fontWeight: '700' },
  statLabel: { ...typography.labelSmall, color: colors.text.tertiary, marginTop: 2 },
  ach: { padding: spacing.md, marginBottom: spacing.sm },
  achT: { ...typography.bodyMedium, color: colors.text.primary, fontWeight: '600' },
  achD: { ...typography.bodySmall, color: colors.text.tertiary, marginTop: 2 },
  inputCard: { padding: spacing.md },
  input: { backgroundColor: colors.surface.secondary, color: colors.text.primary, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border.primary, fontSize: 15 },
});
