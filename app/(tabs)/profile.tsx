import React, { useCallback, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Settings, LogOut, Heart, Trophy, User, Share2, Edit, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen, ScreenHeader, SectionTitle } from '../../components/Screen';
import { OutfitCard } from '../../components/OutfitCard';
import { Empty } from '../../components/Empty';
import { AppButton } from '../../components/AppButton';
import { useAuth } from '../../hooks/useAuth';
import { useCloset } from '../../hooks/useCloset';
import { useOutfits } from '../../hooks/useOutfits';
import { listMyChallenges } from '../../services/challengeService';
import { outfitItems } from '../../components/ItemPicker';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, profile, signOut, refreshProfile } = useAuth();
  const { items, refresh: refreshCloset } = useCloset();
  const { outfits, refresh: refreshOutfits } = useOutfits();
  const [challenges, setChallenges] = useState<import('../../types/challenge').Challenge[]>([]);
  const [showSettings, setShowSettings] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshProfile();
      refreshCloset();
      refreshOutfits();
      if (user) {
        listMyChallenges().then(setChallenges).catch(() => {});
      }
    }, [refreshProfile, refreshCloset, refreshOutfits, user]),
  );

  const stats = useMemo(() => ({
    items: items.length,
    outfits: outfits.length,
    challenges: challenges.length,
    favorites: items.filter(i => i.is_favorite).length,
  }), [items, outfits, challenges]);

  if (!user || !profile) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <LinearGradient colors={[colors.violet, '#4C2A9E']} style={styles.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <View style={styles.avatarWrapper}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.username?.charAt(0).toUpperCase() ?? '?'}</Text>
          </View>
        </View>
        <Text style={styles.username}>@{profile.username}</Text>
        <Text style={styles.memberSince}>Member since {profile.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Unknown'}</Text>
        <View style={styles.stats}>
          {[
            { label: 'Items', value: stats.items },
            { label: 'Outfits', value: stats.outfits },
            { label: 'Challenges', value: stats.challenges },
            { label: 'Favorites', value: stats.favorites },
          ].map((s) => (
            <View key={s.label} style={styles.stat}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <SectionTitle>My Outfits</SectionTitle>
        {outfits.length ? (
          <View style={styles.outfitsGrid}>
            {outfits.slice(0, 6).map((o) => (
              <OutfitCard
                key={o.id}
                width={160}
                title={o.name}
                items={outfitItems(o, items)}
                onPress={() => router.push(`/outfit/${o.id}`)}
              />
            ))}
            {outfits.length > 6 && (
              <AppButton
                title={`View all ${outfits.length} outfits`}
                variant="ghost"
                onPress={() => router.push('/(tabs)/closet')}
                style={styles.viewAllBtn}
              />
            )}
          </View>
        ) : (
          <Empty
            title="No outfits saved yet"
            text="Spin the roulette and save your favorites!"
            actionLabel="Spin Roulette"
            onAction={() => router.push('/roulette')}
          />
        )}

        <SectionTitle>Quick Actions</SectionTitle>
        <View style={styles.actions}>
          <ActionRow
            icon={<Settings color={colors.text.primary} size={22} />}
            label="Settings"
            onPress={() => setShowSettings(true)}
          />
          <ActionRow
            icon={<Share2 color={colors.text.primary} size={22} />}
            label="Share Profile"
            onPress={() => Alert.alert('Share', 'Share your profile link (coming soon)')}
          />
          <ActionRow
            icon={<Edit color={colors.text.primary} size={22} />}
            label="Edit Profile"
            onPress={() => router.push('/(tabs)/settings')}
          />
          <ActionRow
            icon={<LogOut color={colors.status.danger} size={22} />}
            label="Sign Out"
            destructive
            onPress={() => {
              Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign Out', style: 'destructive', onPress: signOut },
              ]);
            }}
          />
        </View>
      </View>

      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          onNavigate={(screen) => {
            setShowSettings(false);
            router.push(`/(tabs)/${screen}`);
          }}
        />
      )}
    </Screen>
  );
}

interface ActionRowProps {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

const ActionRow = ({ icon, label, onPress, destructive }: ActionRowProps) => (
  <TouchableOpacity style={styles.actionRow} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.actionIcon}>{icon}</View>
    <Text style={[styles.actionLabel, destructive && styles.actionLabelDestructive]}>{label}</Text>
    <ChevronRight color={colors.text.tertiary} size={20} />
  </TouchableOpacity>
);

interface SettingsModalProps {
  onClose: () => void;
  onNavigate: (screen: string) => void;
}

const SettingsModal = ({ onClose, onNavigate }: SettingsModalProps) => (
  <View style={styles.modalOverlay} onStartShouldSetResponder={() => true}>
    <View style={styles.modal} onStartShouldSetResponder={() => true}>
      <View style={styles.modalHandle} />
      <Text style={styles.modalTitle}>Settings</Text>
      <View style={styles.modalOptions}>
        {[
          { label: 'Account', screen: 'settings' as const, icon: <User color={colors.text.primary} size={22} /> },
          { label: 'Notifications', screen: 'notifications' as const, icon: <Heart color={colors.text.primary} size={22} /> },
          { label: 'Privacy', screen: 'privacy' as const, icon: <Trophy color={colors.text.primary} size={22} /> },
        ].map((opt) => (
          <TouchableOpacity
            key={opt.label}
            style={styles.modalOption}
            onPress={() => onNavigate(opt.screen)}
            activeOpacity={0.7}
          >
            <View style={styles.modalOptionIcon}>{opt.icon}</View>
            <Text style={styles.modalOptionLabel}>{opt.label}</Text>
            <ChevronRight color={colors.text.tertiary} size={20} />
          </TouchableOpacity>
        ))}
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
  memberSince: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    marginBottom: spacing.lg,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    maxWidth: 320,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    color: colors.ivory,
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 120,
  },
  outfitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  viewAllBtn: {
    marginTop: spacing.md,
  },
  actions: {
    backgroundColor: colors.surface.primary,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
    overflow: 'hidden',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surface.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  actionLabel: {
    flex: 1,
    color: colors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  actionLabelDestructive: {
    color: colors.status.danger,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    maxHeight: '70%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border.primary,
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    color: colors.text.primary,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  modalOptions: {
    gap: spacing.sm,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface.primary,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  modalOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surface.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  modalOptionLabel: {
    flex: 1,
    color: colors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: colors.text.secondary,
    fontSize: 16,
  },
});