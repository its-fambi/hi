import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppButton } from '../components/AppButton';
import { useAuth } from '../hooks/useAuth';
import { colors } from '../constants/colors';
import { radius, spacing } from '../constants/spacing';
import { errMsg, notify } from '../lib/utils';

export default function AuthScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || password.length < 6) return notify('Check your details', 'Enter an email and a password of at least 6 characters.');
    if (mode === 'up' && username.trim().length < 3) return notify('Pick a username', 'Usernames need at least 3 characters.');
    setBusy(true);
    try {
      if (mode === 'in') await signIn(email.trim(), password);
      else {
        const { needsConfirmation } = await signUp(email.trim(), password, username.trim());
        if (needsConfirmation) notify('Check your email', 'We sent a confirmation link. Confirm, then sign in.');
      }
    } catch (e) {
      notify('Authentication failed', errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <LinearGradient colors={[colors.midnight, '#1A1626']} style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.wrap}>
        <Text style={styles.brand}>CLOSET</Text>
        <Text style={[styles.brand, { color: colors.lightViolet, marginBottom: spacing.xl }]}>ROULETTE</Text>
        <View style={styles.card}>
          {mode === 'up' && (
            <TextInput style={styles.input} placeholder="Username" placeholderTextColor={colors.muted} autoCapitalize="none" value={username} onChangeText={setUsername} />
          )}
          <TextInput style={styles.input} placeholder="Email" placeholderTextColor={colors.muted} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          <TextInput style={styles.input} placeholder="Password" placeholderTextColor={colors.muted} secureTextEntry value={password} onChangeText={setPassword} />
          <AppButton title={mode === 'in' ? 'SIGN IN' : 'CREATE ACCOUNT'} onPress={submit} loading={busy} />
          <Pressable onPress={() => setMode(mode === 'in' ? 'up' : 'in')}>
          <Text style={styles.switch}>
            {mode === 'in' ? "New here? Create an account" : 'Have an account? Sign in'}
          </Text>
        </Pressable>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', padding: spacing.lg, width: '100%', maxWidth: 440, alignSelf: 'center' },
  brand: { color: colors.ivory, fontSize: 40, fontWeight: '900', letterSpacing: 6, textAlign: 'center' },
  card: { backgroundColor: colors.graphite, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md, borderWidth: 1, borderColor: colors.border.primary },
  input: { backgroundColor: colors.midnight, color: colors.ivory, borderRadius: radius.md, padding: 14, borderWidth: 1, borderColor: colors.border.primary },
  switch: { color: colors.lightViolet, textAlign: 'center', marginTop: spacing.sm, fontWeight: '600' },
});
