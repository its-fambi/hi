import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen, ScreenHeader } from '../../components/Screen';
import { AppButton } from '../../components/AppButton';
import { Chip } from '../../components/Chip';
import { useAuth } from '../../hooks/useAuth';
import { createChallenge } from '../../services/challengeService';
import { randomRuleLabel } from '../../services/stylist';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';
import { errMsg, notify } from '../../lib/utils';

export default function CreateChallenge() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<'battle' | 'group'>(params.mode === 'battle' ? 'battle' : 'group');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [rule, setRule] = useState('');
  const [busy, setBusy] = useState(false);

  const create = async () => {
    if (!user) return;
    if (title.trim().length < 3) return notify('Give your challenge a title');
    setBusy(true);
    try {
      const c = await createChallenge(user.id, { title: title.trim(), description: description.trim(), mode, rule: rule.trim() });
      router.replace(`/challenge/${c.id}`);
    } catch (e) { notify('Could not create', errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <Screen>
      <ScreenHeader title="New challenge" right={<Pressable onPress={() => router.back()}><Text style={{ color: colors.lightViolet, fontWeight: '700' }}>Close</Text></Pressable>} />
      <View style={{ flexDirection: 'row' }}>
        <Chip label="Battle (1v1)" active={mode === 'battle'} onPress={() => setMode('battle')} />
        <Chip label="Group" active={mode === 'group'} onPress={() => setMode('group')} />
      </View>
      <Text style={styles.label}>Title</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Friday night fit-off" placeholderTextColor={colors.muted} />
      <Text style={styles.label}>Description (optional)</Text>
      <TextInput style={[styles.input, { minHeight: 70 }]} value={description} onChangeText={setDescription} multiline placeholder="Anything players should know" placeholderTextColor={colors.muted} />
      <Text style={styles.label}>Styling rule</Text>
      <TextInput style={styles.input} value={rule} onChangeText={setRule} placeholder="e.g. Create a monochrome outfit." placeholderTextColor={colors.muted} />
      <AppButton title="SURPRISE ME WITH A RULE" variant="ghost" onPress={() => setRule(randomRuleLabel())} style={{ marginTop: spacing.md }} />
      <AppButton title="CREATE CHALLENGE" onPress={create} loading={busy} style={{ marginTop: spacing.lg }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.ivory, fontWeight: '700', marginTop: spacing.lg, marginBottom: spacing.sm },
  input: { backgroundColor: colors.graphite, color: colors.ivory, borderRadius: radius.md, padding: 14, borderWidth: 1, borderColor: colors.border.primary },
});
