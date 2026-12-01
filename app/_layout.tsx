import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../hooks/useAuth';
import { ThemeProvider } from '../context/ThemeContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { colors } from '../constants/colors';
import { spacing } from '../constants/spacing';
import { typography } from '../constants/typography';
import LoadingScreen from '../components/LoadingScreen';

function Gate() {
  const { session, profile, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const inAuth = segments[0] === 'auth';
    const inOnboarding = segments[0] === 'onboarding';

    if (!session && !inAuth) {
      router.replace('/auth');
    } else if (session && inAuth) {
      router.replace('/');
    } else if (session && !inAuth && !inOnboarding && profile?.onboarding_completed === false) {
      router.replace('/onboarding');
    }
  }, [session, profile?.onboarding_completed, loading, segments, router]);

  if (loading) {
    return <LoadingScreen isLoading={loading} onFinish={() => {}} />;
  }
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background.primary } }} />;
}

function SetupNotice() {
  return (
    <View style={styles.center}>
      <Text style={styles.h1}>Almost there</Text>
      <Text style={styles.p}>
        Closet Roulette needs your free Supabase project keys.{'\n\n'}
        1. Copy .env.example to .env{'\n'}
        2. Paste EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY{'\n'}
        3. Restart with: npx expo start -c{'\n\n'}
        Full steps are in README.md.
      </Text>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <ThemeProvider>
        {isSupabaseConfigured ? (
          <AuthProvider>
            <Gate />
          </AuthProvider>
        ) : (
          <SetupNotice />
        )}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: colors.background.primary, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  h1: { ...typography.headlineLarge, color: colors.text.primary, marginBottom: spacing.md },
  p: { ...typography.bodyMedium, color: colors.text.secondary, lineHeight: 24, maxWidth: 420 },
});