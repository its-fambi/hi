import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View, TouchableOpacity } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { User, Bell, Shield, Palette, Moon, HelpCircle, LogOut, ChevronRight, Sun } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen, SectionTitle } from '../../components/Screen';
import { AppButton } from '../../components/AppButton';
import { useAuth } from '../../hooks/useAuth';
import { useTheme, THEME_COLORS } from '../../context/ThemeContext';
import { radius, spacing } from '../../constants/spacing';

export default function SettingsScreen() {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const { colorScheme, toggleColorScheme, themeColor, setThemeColor, colors: themeColors } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showAccountSheet, setShowAccountSheet] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshProfile();
    }, [refreshProfile]),
  );

  return (
    <Screen style={{ backgroundColor: themeColors.background.primary }}>
      <LinearGradient colors={[themeColors.brand.gradient[0], themeColors.brand.gradient[1]]} style={styles.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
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
        <View style={[styles.card, { backgroundColor: themeColors.surface.primary, borderColor: themeColors.border.primary }]}>
          <SettingsRow
            icon={<User color={themeColors.text.primary} size={22} />}
            label="Account Settings"
            description="Username, email, password"
            onPress={() => setShowAccountSheet(true)}
            themeColors={themeColors}
          />
          <SettingsRow
            icon={<Bell color={themeColors.text.primary} size={22} />}
            label="Notifications"
            description="Push notifications and emails"
            trailing={
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: themeColors.border.primary, true: themeColors.brand.primary }}
                thumbColor={themeColors.background.primary}
              />
            }
            themeColors={themeColors}
          />
        </View>

        <SectionTitle>Appearance</SectionTitle>
        <View style={[styles.card, { backgroundColor: themeColors.surface.primary, borderColor: themeColors.border.primary }]}>
          <SettingsRow
            icon={colorScheme === 'dark' ? <Moon color={themeColors.text.primary} size={22} /> : <Sun color={themeColors.text.primary} size={22} />}
            label="Color Scheme"
            description={colorScheme === 'dark' ? 'Dark mode' : 'Light mode'}
            trailing={
              <Switch
                value={colorScheme === 'dark'}
                onValueChange={() => toggleColorScheme()}
                trackColor={{ false: themeColors.border.primary, true: themeColors.brand.primary }}
                thumbColor={themeColors.background.primary}
              />
            }
            themeColors={themeColors}
          />
          <SettingsRow
            icon={<Palette color={themeColors.text.primary} size={22} />}
            label="Theme Color"
            description={THEME_COLORS.find(c => c.value === themeColor)?.name ?? 'Custom'}
            onPress={() => setShowThemePicker(true)}
            themeColors={themeColors}
          />
        </View>

        <SectionTitle>Privacy & Security</SectionTitle>
        <View style={[styles.card, { backgroundColor: themeColors.surface.primary, borderColor: themeColors.border.primary }]}>
          <SettingsRow
            icon={<Shield color={themeColors.text.primary} size={22} />}
            label="Privacy Settings"
            description="Data sharing, profile visibility"
            onPress={() => Alert.alert('Coming Soon', 'Privacy controls coming soon!')}
            themeColors={themeColors}
          />
          <SettingsRow
            icon={<HelpCircle color={themeColors.text.primary} size={22} />}
            label="Help & Support"
            description="FAQ, contact us, feedback"
            onPress={() => Alert.alert('Help & Support', 'Visit our website or email support@closetroulette.app')}
            themeColors={themeColors}
          />
        </View>

        <SectionTitle>About</SectionTitle>
        <View style={[styles.card, { backgroundColor: themeColors.surface.primary, borderColor: themeColors.border.primary }]}>
          <SettingsRow
            icon={<ChevronRight color={themeColors.text.tertiary} size={22} />}
            label="Version"
            description="1.0.0 (build 1)"
            themeColors={themeColors}
          />
          <SettingsRow
            icon={<ChevronRight color={themeColors.text.tertiary} size={22} />}
            label="Terms of Service"
            description="Read our terms"
            onPress={() => router.push('/(tabs)/terms')}
            themeColors={themeColors}
          />
          <SettingsRow
            icon={<ChevronRight color={themeColors.text.tertiary} size={22} />}
            label="Privacy Policy"
            description="Read our privacy policy"
            onPress={() => router.push('/(tabs)/privacy')}
            themeColors={themeColors}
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
            themeColors={themeColors}
          />
        )}

        {showAccountSheet && (
          <AccountSheet
            onClose={() => setShowAccountSheet(false)}
            onDelete={() => {
              setShowAccountSheet(false);
              setShowDeleteAlert(true);
            }}
            themeColors={themeColors}
          />
        )}

        {showThemePicker && (
          <ThemePickerModal
            onClose={() => setShowThemePicker(false)}
            onSelect={setThemeColor}
            currentColor={themeColor}
            themeColors={themeColors}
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
  themeColors: any;
}

const SettingsRow = ({ icon, label, description, trailing, onPress, themeColors }: SettingsRowProps) => (
  <TouchableOpacity
    style={[styles.row, onPress && styles.rowPressable]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={[styles.rowIcon, { backgroundColor: themeColors.surface.secondary }]}>{icon}</View>
    <View style={styles.rowContent}>
      <Text style={[styles.rowLabel, { color: themeColors.text.primary }]}>{label}</Text>
      {description && <Text style={[styles.rowDescription, { color: themeColors.text.tertiary }]}>{description}</Text>}
    </View>
    {trailing || (onPress && <ChevronRight color={themeColors.text.tertiary} size={20} />)}
  </TouchableOpacity>
);

interface AlertModalProps {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  destructive?: boolean;
  themeColors: any;
}

const AlertModal = ({ title, message, onConfirm, onCancel, confirmText = 'Confirm', destructive, themeColors }: AlertModalProps) => (
  <View style={styles.modalOverlay} onStartShouldSetResponder={() => true}>
    <View style={[styles.modal, { backgroundColor: themeColors.background.primary }]} onStartShouldSetResponder={() => true}>
      <Text style={[styles.modalTitle, { color: themeColors.text.primary }]}>{title}</Text>
      <Text style={[styles.modalMessage, { color: themeColors.text.secondary }]}>{message}</Text>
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
  themeColors: any;
}

const AccountSheet = ({ onClose, onDelete, themeColors }: AccountSheetProps) => (
  <View style={styles.modalOverlay} onStartShouldSetResponder={() => true}>
    <View style={[styles.sheet, { backgroundColor: themeColors.background.primary }]} onStartShouldSetResponder={() => true}>
      <View style={[styles.modalHandle, { backgroundColor: themeColors.border.primary }]} />
      <Text style={[styles.sheetTitle, { color: themeColors.text.primary }]}>Account</Text>
      <View style={styles.sheetOptions}>
        <TouchableOpacity style={[styles.sheetOption, { backgroundColor: themeColors.surface.primary, borderColor: themeColors.border.primary }]} onPress={onClose} activeOpacity={0.7}>
          <View style={[styles.sheetOptionIcon, { backgroundColor: themeColors.surface.secondary }]}>
            <User color={themeColors.text.primary} size={22} />
          </View>
          <Text style={[styles.sheetOptionLabel, { color: themeColors.text.primary }]}>Edit Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.sheetOption, { backgroundColor: themeColors.surface.primary, borderColor: themeColors.border.primary }]} onPress={onClose} activeOpacity={0.7}>
          <View style={[styles.sheetOptionIcon, { backgroundColor: themeColors.surface.secondary }]}>
            <Shield color={themeColors.text.primary} size={22} />
          </View>
          <Text style={[styles.sheetOptionLabel, { color: themeColors.text.primary }]}>Security</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.sheetOption, styles.sheetOptionDestructive, { backgroundColor: themeColors.surface.primary, borderColor: themeColors.status.danger }]} onPress={onDelete} activeOpacity={0.7}>
          <View style={[styles.sheetOptionIcon, { backgroundColor: themeColors.surface.secondary }]}>
            <LogOut color={themeColors.status.danger} size={22} />
          </View>
          <Text style={[styles.sheetOptionLabelDestructive, { color: themeColors.status.danger }]}>Delete Account</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
);

interface ThemePickerModalProps {
  onClose: () => void;
  onSelect: (color: string) => void;
  currentColor: string;
  themeColors: any;
}

const ThemePickerModal = ({ onClose, onSelect, currentColor, themeColors }: ThemePickerModalProps) => (
  <View style={styles.modalOverlay} onStartShouldSetResponder={() => true}>
    <View style={[styles.themePickerModal, { backgroundColor: themeColors.background.primary }]} onStartShouldSetResponder={() => true}>
      <View style={[styles.modalHandle, { backgroundColor: themeColors.border.primary }]} />
      <Text style={[styles.sheetTitle, { color: themeColors.text.primary }]}>Choose Theme Color</Text>
      <View style={styles.colorGrid}>
        {THEME_COLORS.map((color) => (
          <TouchableOpacity
            key={color.name}
            style={[
              styles.colorOption,
              currentColor === color.value && styles.colorOptionSelected,
            ]}
            onPress={() => {
              onSelect(color.value);
              onClose();
            }}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.colorCircle,
                { backgroundColor: color.value },
                currentColor === color.value && styles.colorCircleSelected,
              ]}
            />
            <Text style={[styles.colorName, { color: themeColors.text.primary }]}>{color.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity style={styles.colorCloseBtn} onPress={onClose} activeOpacity={0.7}>
        <Text style={[styles.colorCloseBtnText, { color: themeColors.text.secondary }]}>Cancel</Text>
      </TouchableOpacity>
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
    color: 'rgba(255,255,255,1)',
    fontSize: 36,
    fontWeight: '800',
  },
  username: {
    color: 'rgba(255,255,255,1)',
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
    backgroundColor: 'transparent',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'transparent',
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  rowPressable: {
    // extra styles for pressable rows
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  rowContent: {
    flex: 1,
    minWidth: 0,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  rowDescription: {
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
    backgroundColor: 'transparent',
    borderRadius: radius.xl,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 340,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  modalMessage: {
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
    backgroundColor: 'transparent',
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
    backgroundColor: 'transparent',
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  sheetTitle: {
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
    backgroundColor: 'transparent',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  sheetOptionDestructive: {
    borderColor: 'transparent',
  },
  sheetOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  sheetOptionLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  sheetOptionLabelDestructive: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  // Theme Picker Modal Styles
  themePickerModal: {
    backgroundColor: 'transparent',
    borderRadius: radius.xl,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    width: '100%',
    maxWidth: 380,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  colorOption: {
    alignItems: 'center',
    width: 70,
  },
  colorOptionSelected: {
    // selected styles applied via colorCircleSelected
  },
  colorCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: 'transparent',
    marginBottom: spacing.xs,
  },
  colorCircleSelected: {
    borderColor: 'rgba(255,255,255,1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  colorName: {
    fontSize: 12,
    fontWeight: '500',
  },
  colorCloseBtn: {
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  colorCloseBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
});