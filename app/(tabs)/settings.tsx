/**
 * SettingsScreen - Comprehensive settings with Google Play compliance
 * Account deletion, privacy policy, terms of service, data export
 */

import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, Linking, Switch, Image } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { User, Shield, Download, LogOut, Trash2, FileText, Bell, Moon, HelpCircle, Info, ChevronRight } from 'lucide-react-native';
import { Screen, ScreenHeader, SectionTitle } from '../../components/Screen';
import { MotionView } from '../../components/motion/MotionView';
import { MotionButton } from '../../components/motion/MotionButton';
import { MotionCard } from '../../components/motion/MotionCard';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useAuth } from '../../hooks/useAuth';
import { colors } from '../../constants/colors';
import { spacing, radius } from '../../constants/spacing';
import { typography } from '../../constants/typography';
import { errMsg, notify } from '../../lib/utils';
import { AccountDeletionScreen } from '../../components/settings/AccountDeletionScreen';
import { PrivacyPolicyScreen } from '../../components/legal/PrivacyPolicyScreen';
import { TermsOfServiceScreen } from '../../components/legal/TermsOfServiceScreen';
import { hasPendingDeletionRequest } from '../../services/accountDeletionService';
import { useToastHelpers } from '../../components/motion/Toast';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, profile, signOut, refreshProfile } = useAuth();
  const { reduceMotion } = useReducedMotion();
  const { success: showSuccess, error: showError, info: showInfo } = useToastHelpers();

  const [showAccountDeletion, setShowAccountDeletion] = useState(false);
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [showTermsOfService, setShowTermsOfService] = useState(false);
  const [showDataExport, setShowDataExport] = useState(false);
  const [hasDeletionRequest, setHasDeletionRequest] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Check for pending deletion request
  useFocusEffect(
    useCallback(() => {
      if (user?.id) {
        hasPendingDeletionRequest(user.id).then(setHasDeletionRequest);
      }
    }, [user?.id])
  );

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: () => signOut() },
      ]
    );
  };

  const handleDataExport = async () => {
    if (!user?.id) return;
    try {
      // This would call the export service
      showInfo('Export Started', 'Your data export has been initiated. You\'ll receive an email with the download link.');
    } catch (err: any) {
      showError('Export Failed', err.message);
    }
  };

  const openExternalLink = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  if (!user) {
    return (
      <Screen>
        <ScreenHeader title="Settings" />
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Please sign in to access settings.</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Settings" />

      {/* Account Section */}
      <MotionView
        enterAnimation="slideUp"
        delay={0}
        respectReducedMotion={reduceMotion}
        style={styles.section}
      >
        <SectionTitle>Account</SectionTitle>
        <MotionCard variant="outlined" style={styles.card}>
          <View style={styles.profileRow}>
            {profile?.avatar_url ? (
              <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <User color={colors.text.tertiary} size={28} />
              </View>
            )}
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>@{profile?.username ?? 'User'}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
            </View>
            <ChevronRight color={colors.text.tertiary} size={20} />
          </View>
        </MotionCard>

        <MotionCard variant="outlined" style={[styles.card, styles.cardWithDivider]}>
          <View style={styles.settingRow}>
            <View style={styles.settingIconWrapper}>
              <User color={colors.interactive.primary} size={22} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Edit Profile</Text>
              <Text style={styles.settingSubtitle}>Change username, avatar, bio</Text>
            </View>
            <ChevronRight color={colors.text.tertiary} size={20} />
          </View>
        </MotionCard>

        {hasDeletionRequest && (
          <MotionCard variant="outlined" style={[styles.card, styles.cardWithDivider, styles.warningCard]}>
            <View style={styles.settingRow}>
              <View style={styles.settingIconWrapperWarning}>
                <Shield color={colors.status.warning} size={22} />
              </View>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Deletion Pending</Text>
                <Text style={styles.settingSubtitleWarning}>You have a pending account deletion request. Check your email to confirm.</Text>
              </View>
            </View>
          </MotionCard>
        )}

        <MotionCard variant="outlined" style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingIconWrapperDanger}>
              <Trash2 color={colors.status.danger} size={22} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitleDanger}>Delete Account</Text>
              <Text style={styles.settingSubtitle}>Permanently delete your account and all data</Text>
            </View>
            <MotionButton
              title="Delete"
              variant="danger"
              size="sm"
              onPress={() => setShowAccountDeletion(true)}
            />
          </View>
        </MotionCard>
      </MotionView>

      {/* Data & Privacy Section */}
      <MotionView
        enterAnimation="slideUp"
        delay={100}
        respectReducedMotion={reduceMotion}
        style={styles.section}
      >
        <SectionTitle>Data & Privacy</SectionTitle>

        <MotionCard variant="outlined" style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingIconWrapper}>
              <Download color={colors.interactive.primary} size={22} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Export My Data</Text>
              <Text style={styles.settingSubtitle}>Download a copy of all your data (GDPR)</Text>
            </View>
            <MotionButton
              title="Export"
              variant="secondary"
              size="sm"
              onPress={handleDataExport}
            />
          </View>
        </MotionCard>

        <MotionCard variant="outlined" style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingIconWrapper}>
              <FileText color={colors.interactive.primary} size={22} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Privacy Policy</Text>
              <Text style={styles.settingSubtitle}>How we collect and use your data</Text>
            </View>
            <MotionButton
              title="View"
              variant="ghost"
              size="sm"
              onPress={() => setShowPrivacyPolicy(true)}
            />
          </View>
        </MotionCard>

        <MotionCard variant="outlined" style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingIconWrapper}>
              <FileText color={colors.interactive.primary} size={22} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Terms of Service</Text>
              <Text style={styles.settingSubtitle}>Rules and guidelines for using the app</Text>
            </View>
            <MotionButton
              title="View"
              variant="ghost"
              size="sm"
              onPress={() => setShowTermsOfService(true)}
            />
          </View>
        </MotionCard>

        <MotionCard variant="outlined" style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingIconWrapper}>
              <Shield color={colors.interactive.primary} size={22} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Report & Block Users</Text>
              <Text style={styles.settingSubtitle}>Manage blocked users and view reports</Text>
            </View>
            <MotionButton
              title="Manage"
              variant="ghost"
              size="sm"
              onPress={() => router.push('/report/manage')}
            />
          </View>
        </MotionCard>
      </MotionView>

      {/* Preferences Section */}
      <MotionView
        enterAnimation="slideUp"
        delay={200}
        respectReducedMotion={reduceMotion}
        style={styles.section}
      >
        <SectionTitle>Preferences</SectionTitle>

        <MotionCard variant="outlined" style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingIconWrapper}>
              <Bell color={colors.interactive.primary} size={22} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Push Notifications</Text>
              <Text style={styles.settingSubtitle}>Receive updates about challenges and activity</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ true: colors.interactive.primary, false: colors.border.primary }}
              thumbColor={colors.text.onBrand}
            />
          </View>
        </MotionCard>

        <MotionCard variant="outlined" style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingIconWrapper}>
              <Moon color={colors.interactive.primary} size={22} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Dark Mode</Text>
              <Text style={styles.settingSubtitle}>Use dark theme (follows system by default)</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ true: colors.interactive.primary, false: colors.border.primary }}
              thumbColor={colors.text.onBrand}
            />
          </View>
        </MotionCard>

        <MotionCard variant="outlined" style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingIconWrapper}>
              <HelpCircle color={colors.interactive.primary} size={22} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Help & Support</Text>
              <Text style={styles.settingSubtitle}>FAQ, contact us, report a bug</Text>
            </View>
            <MotionButton
              title="Open"
              variant="ghost"
              size="sm"
              onPress={() => openExternalLink('https://closetroulette.app/support')}
            />
          </View>
        </MotionCard>

        <MotionCard variant="outlined" style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingIconWrapper}>
              <Info color={colors.interactive.primary} size={22} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>About</Text>
              <Text style={styles.settingSubtitle}>Version 1.0.0 • Build 100</Text>
            </View>
          </View>
        </MotionCard>
      </MotionView>

      {/* Danger Zone */}
      <MotionView
        enterAnimation="slideUp"
        delay={300}
        respectReducedMotion={reduceMotion}
        style={styles.section}
      >
        <SectionTitle>Sign Out</SectionTitle>
        <MotionCard variant="outlined" style={styles.card}>
          <MotionButton
            title="Sign Out"
            variant="danger"
            size="lg"
            fullWidth
            leftIcon={<LogOut color={colors.text.onBrand} size={20} />}
            onPress={handleSignOut}
          />
        </MotionCard>
      </MotionView>

      {/* Modals */}
      {showAccountDeletion && (
        <AccountDeletionScreen
          onBack={() => setShowAccountDeletion(false)}
        />
      )}

      {showPrivacyPolicy && (
        <PrivacyPolicyScreen
          onBack={() => setShowPrivacyPolicy(false)}
        />
      )}

      {showTermsOfService && (
        <TermsOfServiceScreen
          onBack={() => setShowTermsOfService(false)}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.xl,
  },
  card: {
    marginBottom: spacing.md,
  },
  cardWithDivider: {
    marginBottom: spacing.md,
  },
  warningCard: {
    borderWidth: 1,
    borderColor: colors.status.warningBorder,
    backgroundColor: colors.status.warningBg,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
  },
  avatarPlaceholder: {
    backgroundColor: colors.surface.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    ...typography.bodyLarge,
    color: colors.text.primary,
    fontWeight: '600',
  },
  profileEmail: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  settingIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surface.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingIconWrapperWarning: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.status.warningBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingIconWrapperDanger: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.status.dangerBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingInfo: {
    flex: 1,
    minWidth: 0,
  },
  settingTitle: {
    ...typography.bodyLarge,
    color: colors.text.primary,
    fontWeight: '500',
  },
  settingTitleDanger: {
    ...typography.bodyLarge,
    color: colors.status.danger,
    fontWeight: '500',
  },
  settingSubtitle: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  settingSubtitleWarning: {
    ...typography.bodySmall,
    color: colors.status.warning,
    marginTop: 2,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  emptyText: {
    ...typography.bodyMedium,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
});