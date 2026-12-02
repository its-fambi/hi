import React, { useCallback, useState } from 'react';
import { StyleSheet, Pressable, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Screen, ScreenHeader, SectionTitle } from '../../components/Screen';
import { AppButton } from '../../components/AppButton';
import { Chip } from '../../components/Chip';
import { ChallengeCard } from '../../components/ChallengeCard';
import { Empty } from '../../components/Empty';
import { useAuth } from '../../hooks/useAuth';
import {
  acceptFriend, joinChallenge, leaderboard, listFriends, listMyChallenges, removeFriendship, sendFriendRequest,
} from '../../services/challengeService';
import { Challenge, FriendEntry, Profile } from '../../types/challenge';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';
import { errMsg, notify } from '../../lib/utils';

type Tab = 'challenges' | 'friends' | 'leaderboard';

export default function FriendsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('challenges');
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [friends, setFriends] = useState<FriendEntry[]>([]);
  const [board, setBoard] = useState<Profile[]>([]);
  const [code, setCode] = useState('');
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const [c, f, b] = await Promise.all([listMyChallenges(), listFriends(user.id), leaderboard()]);
      setChallenges(c); setFriends(f); setBoard(b);
    } catch (e) { notify('Could not load', errMsg(e)); }
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const join = async () => {
    if (!code.trim()) return;
    setBusy(true);
    try {
      const id = await joinChallenge(code);
      setCode('');
      router.push(`/challenge/${id}`);
    } catch (e) { notify('Could not join', errMsg(e)); } finally { setBusy(false); }
  };

  const addFriend = async () => {
    if (!user || !username.trim()) return;
    setBusy(true);
    try {
      await sendFriendRequest(user.id, username);
      setUsername('');
      notify('Request sent');
      load();
    } catch (e) { notify('Could not send request', errMsg(e)); } finally { setBusy(false); }
  };

  const accepted = friends.filter((f) => f.friendship.status === 'accepted');
  const incoming = friends.filter((f) => f.friendship.status === 'pending' && f.incoming);
  const outgoing = friends.filter((f) => f.friendship.status === 'pending' && !f.incoming);

  return (
    <Screen>
      <ScreenHeader title="Friends" subtitle="Challenges, crews and rankings" />
      <View style={styles.wrap}>
        <Chip label="Challenges" active={tab === 'challenges'} onPress={() => setTab('challenges')} />
        <Chip label="Friends" active={tab === 'friends'} onPress={() => setTab('friends')} />
        <Chip label="Leaderboard" active={tab === 'leaderboard'} onPress={() => setTab('leaderboard')} />
      </View>

      {tab === 'challenges' && (
        <>
          <AppButton title="CREATE A CHALLENGE" onPress={() => router.push('/challenge/create')} style={{ marginTop: spacing.md }} />
          <SectionTitle>Join with a code</SectionTitle>
          <View style={styles.inline}>
            <TextInput style={[styles.input, { flex: 1 }]} value={code} onChangeText={(t) => setCode(t.toUpperCase())} placeholder="INVITE CODE" placeholderTextColor={colors.muted} autoCapitalize="characters" maxLength={8} />
            <AppButton title="JOIN" onPress={join} loading={busy} />
          </View>
          <SectionTitle>Your challenges</SectionTitle>
          {challenges.length ? challenges.map((c) => <ChallengeCard key={c.id} challenge={c} onPress={() => router.push(`/challenge/${c.id}`)} />) : <Empty title="No challenges yet" text="Create one or enter a friend's code above." />}
        </>
      )}

      {tab === 'friends' && (
        <>
          <SectionTitle>Add by username</SectionTitle>
          <View style={styles.inline}>
            <TextInput style={[styles.input, { flex: 1 }]} value={username} onChangeText={setUsername} placeholder="username" placeholderTextColor={colors.muted} autoCapitalize="none" />
            <AppButton title="ADD" onPress={addFriend} loading={busy} />
          </View>
          {incoming.length ? <SectionTitle>Requests</SectionTitle> : null}
          {incoming.map((f) => (
            <View key={f.friendship.id} style={styles.row}>
              <Text style={styles.name}>{f.other.username}</Text>
              <AppButton title="ACCEPT" onPress={async () => { try { await acceptFriend(f.friendship.id); load(); } catch (e) { notify('Failed', errMsg(e)); } }} />
            </View>
          ))}
          <SectionTitle>Your friends</SectionTitle>
          {accepted.length ? accepted.map((f) => (
            <View key={f.friendship.id} style={styles.row}>
              <Text style={styles.name}>{f.other.username}</Text>
              <Text style={styles.pts}>{f.other.points} pts</Text>
              <Pressable onPress={async () => { try { await removeFriendship(f.friendship.id); load(); } catch (e) { notify('Failed', errMsg(e)); } }}>
  <Text style={styles.remove}>Remove</Text>
</Pressable>
            </View>
          )) : <Empty title="No friends yet" text="Add friends by username, or just share a challenge code." />}
          {outgoing.length ? <Text style={styles.pending}>Pending: {outgoing.map((o) => o.other.username).join(', ')}</Text> : null}
        </>
      )}

      {tab === 'leaderboard' && (
        <>
          <SectionTitle>Top stylists</SectionTitle>
          {board.map((p, i) => (
            <View key={p.id} style={[styles.row, p.id === user?.id && { borderColor: colors.violet }]}>
              <Text style={styles.rank}>{i + 1}</Text>
              <Text style={styles.name}>{p.username}</Text>
              <Text style={styles.pts}>{p.points} pts</Text>
            </View>
          ))}
          <Text style={styles.pending}>Earn 5 points per submission and 10 per vote you receive.</Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  inline: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  input: { backgroundColor: colors.graphite, color: colors.ivory, borderRadius: radius.md, padding: 14, borderWidth: 1, borderColor: colors.border.primary },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.graphite, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border.primary },
  rank: { color: colors.lightViolet, fontWeight: '800', width: 28 },
  name: { color: colors.ivory, fontWeight: '600', flex: 1 },
  pts: { color: colors.lightViolet, fontWeight: '700', marginRight: spacing.md },
  remove: { color: colors.status.danger, fontSize: 12 },
  pending: { color: colors.muted, marginTop: spacing.md, fontSize: 12 },
});
