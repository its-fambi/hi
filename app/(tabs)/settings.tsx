import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View, TouchableOpacity } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { User, Bell, Shield, Palette, Moon, HelpCircle, LogOut, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen, SectionTitle } from '../../components/Screen';
import { AppButton } from '../../components/AppButton';
import { useAuth } from '../../hooks/useAuth';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';

export default function SettingsScreen() {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [showAccountSheet, setShowAccountSheet] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshProfile();
    }, [refreshProfile]),
  );

  return (
    <Screen>
      <LinearGradient colors={[colors.violet, '#4C2A9E']} style={styles.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <View style={styles.avatarWrapper}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile?.username?.charAt(0).toUpperCase() ?? '?'}</Text>
          </View>
        </View>
        <Text style={styles.username}>@{profile?.username ?? 'User'}</Text>
        <Text style={styles.subtitle}>Manage your account and preferences</Text>
      </LinearGradient>

      <View style={styles.content}>
        <SectionTitle>Account</SectionTitle>
        <View style={styles.card}>
          <SettingsRow
            icon={<User color={colors.text.primary} size={22} />}
            label="Account Settings"
            description="Username, email, password"
            onPress={() => setShowAccountSheet(true)}
          />
          <SettingsRow
            icon={<Bell color={colors.text.primary} size={22} />}
            label="Notifications"
            description="Push notifications and emails"
            trailing={
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: colors.border.primary, true: colors.violet }}
                thumbColor={colors.ivory}
              />
            }
          />
        </View>

        <SectionTitle>Appearance</SectionTitle>
        <View style={styles.card}>
          <SettingsRow
            icon={<Moon color={colors.text.primary} size={22} />}
            label="Dark Mode"
            description="System default (dark)"
            trailing={
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{ false: colors.border.primary, true: colors.violet }}
                thumbColor={colors.ivory}
              />
            }
          />
          <SettingsRow
            icon={<Palette color={colors.text.primary} size={22} />}
            label="Theme Color"
            description="Violet (default)"
            onPress={() => Alert.alert('Coming Soon', 'Custom themes coming in a future update!')}
          />
        </View>

        <SectionTitle>Privacy & Security</SectionTitle>
        <View style={styles.card}>
          <SettingsRow
            icon={<Shield color={colors.text.primary} size={22} />}
            label="Privacy Settings"
            description="Data sharing, profile visibility"
            onPress={() => Alert.alert('Coming Soon', 'Privacy controls coming soon!')}
          />
          <SettingsRow
            icon={<HelpCircle color={colors.text.primary} size={22} />}
            label="Help & Support"
            description="FAQ, contact us, feedback"
            onPress={() => Alert.alert('Help & Support', 'Visit our website or email support@closetroulette.app')}
          />
        </View>

        <SectionTitle>About</SectionTitle>
        <View style={styles.card}>
          <SettingsRow
            icon={<ChevronRight color={colors.text.tertiary} size={22} />}
            label="Version"
            description="1.0.0 (build 1)"
          />
          <SettingsRow
            icon={<ChevronRight color={colors.text.tertiary} size={22} />}
            label="Terms of Service"
            description="Read our terms"
            onPress={() => Alert.alert('Terms of Service', 'View at closetroulette.app/terms')}
          />
          <SettingsRow
            icon={<ChevronRight color={colors.text.tertiary} size={22} />}
            label="Privacy Policy"
            description="Read our privacy policy"
            onPress={() => Alert.alert('Privacy Policy', 'View at closetroulette.app/privacy')}
          />
        </View>

        <AppButton
          title="Sign Out"
          variant="danger"
          onPress={() => {
            Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign Out', style: 'destructive', onPress: signOut },
            ]);
          }}
          style={styles.signOutBtn}
        />

        {showDeleteAlert && (
          <AlertModal
            title="Delete Account"
            message="This action is irreversible. All your outfits, items, and challenge history will be permanently deleted. Are you sure?"
            onConfirm={() => {
              setShowDeleteAlert(false);
              Alert.alert('Account Deleted', 'Your account has been scheduled for deletion.');
            }}
            onCancel={() => setShowDeleteAlert(false)}
            confirmText="Delete Forever"
            destructive
          />
        )}

        {showAccountSheet && (
          <AccountSheet
            onClose={() => setShowAccountSheet(false)}
            onDelete={() => {
              setShowAccountSheet(false);
              setShowDeleteAlert(true);
            }}
          />
        )}
      </View>
    </Screen>
  );
}

interface SettingsRowProps {
  icon: React.ReactNode;
  label: string;
  description?: string;
  trailing?: React.ReactNode;
  onPress?: () => void;
}

const SettingsRow = ({ icon, label, description, trailing, onPress }: SettingsRowProps) => (
  <TouchableOpacity
    style={[styles.row, onPress && styles.rowPressable]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={styles.rowIcon}>{icon}</View>
    <View style={styles.rowContent}>
      <Text style={styles.rowLabel}>{label}</Text>
      {description && <Text style={styles.rowDescription}>{description}</Text>}
    </View>
    {trailing || (onPress && <ChevronRight color={colors.text.tertiary} size={20} />)}
  </TouchableOpacity>
);

interface AlertModalProps {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  destructive?: boolean;
}

const AlertModal = ({ title, message, onConfirm, onCancel, confirmText = 'Confirm', destructive }: AlertModalProps) => (
  <View style={styles.modalOverlay} onStartShouldSetResponder={() => true}>
    <View style={styles.modal} onStartShouldSetResponder={() => true}>
      <Text style={styles.modalTitle}>{title}</Text>
      <Text style={styles.modalMessage}>{message}</Text>
      <View style={styles.modalActions}>
        <AppButton title="Cancel" variant="ghost" onPress={onCancel} style={styles.modalBtn} />
        <AppButton
          title={confirmText}
          variant={destructive ? 'danger' : 'primary'}
          onPress={onConfirm}
          style={styles.modalBtn}
        />
      </View>
    </View>
  </View>
);

interface AccountSheetProps {
  onClose: () => void;
  onDelete: () => void;
}

const AccountSheet = ({ onClose, onDelete }: AccountSheetProps) => (
  <View style={styles.modalOverlay} onStartShouldSetResponder={() => true}>
    <View style={styles.sheet} onStartShouldSetResponder={() => true}>
      <View style={styles.modalHandle} />
      <Text style={styles.sheetTitle}>Account</Text>
      <View style={styles.sheetOptions}>
        <TouchableOpacity style={styles.sheetOption} onPress={onClose} activeOpacity={0.7}>
          <View style={styles.sheetOptionIcon}>
            <User color={colors.text.primary} size={22} />
          </View>
          <Text style={styles.sheetOptionLabel}>Edit Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.sheetOption} onPress={onClose} activeOpacity={0.7}>
          <View style={styles.sheetOptionIcon}>
            <Shield color={colors.text.primary} size={22} />
          </View>
          <Text style={styles.sheetOptionLabel}>Security</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.sheetOption, styles.sheetOptionDestructive]} onPress={onDelete} activeOpacity={0.7}>
          <View style={styles.sheetOptionIcon}>
            <LogOut color={colors.status.danger} size={22} />
          </View>
          <Text style={styles.sheetOptionLabelDestructive}>Delete Account</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  hero: {
    borderRadius: radius.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  avatarWrapper: {
    marginBottom: spacing.md,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarText: {
    color: colors.ivory,
    fontSize: 36,
    fontWeight: '800',
  },
  username: {
    color: colors.ivory,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 4,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 120,
  },
  card: {
    backgroundColor: colors.surface.primary,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  rowPressable: {
    // extra styles for pressable rows
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surface.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  rowContent: {
    flex: 1,
    minWidth: 0,
  },
  rowLabel: {
    color: colors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  rowDescription: {
    color: colors.text.tertiary,
    fontSize: 12,
    marginTop: 2,
  },
  signOutBtn: {
    marginTop: spacing.lg,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: spacing.lg,
  },
  modal: {
    backgroundColor: colors.background.primary,
    borderRadius: radius.xl,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 340,
  },
  modalTitle: {
    color: colors.text.primary,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  modalMessage: {
    color: colors.text.secondary,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  modalBtn: {
    flex: 1,
  },
  sheet: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    width: '100%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border.primary,
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  sheetTitle: {
    color: colors.text.primary,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  sheetOptions: {
    gap: spacing.sm,
  },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface.primary,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  sheetOptionDestructive: {
    borderColor: colors.status.danger,
  },
  sheetOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surface.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  sheetOptionLabel: {
    flex: 1,
    color: colors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  sheetOptionLabelDestructive: {
    flex: 1,
    color: colors.status.danger,
    fontSize: 16,
    fontWeight: '500',
  },
});