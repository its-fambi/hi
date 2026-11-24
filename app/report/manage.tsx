/**
 * ReportManageScreen - Manage blocked users and view report history
 */

import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Alert, FlatList, Image } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { User, X, Shield, Trash2, FileText, ChevronRight } from 'lucide-react-native';
import { Screen, ScreenHeader, SectionTitle } from '../../components/Screen';
import { MotionView } from '../../components/motion/MotionView';
import { MotionCard } from '../../components/motion/MotionCard';
import { MotionButton } from '../../components/motion/MotionButton';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useAuth } from '../../hooks/useAuth';
import { colors } from '../../constants/colors';
import { spacing, radius } from '../../constants/spacing';
import { typography } from '../../constants/typography';
import { getBlockedUsers, unblockUser, getUserReports, getPendingReports, resolveReport } from '../../services/reportService';
import { useToastHelpers } from '../../components/motion/Toast';

interface BlockedUser {
  id: string;
  username: string;
  avatar_url: string | null;
  blockedAt: string;
}

interface UserReport {
  id: string;
  reportedId: string;
  reportedUsername: string;
  reportedAvatar: string | null;
  reason: string;
  description: string | null;
  status: string;
  createdAt: string;
}

interface PendingReport {
  id: string;
  reporter: { id: string; username: string; avatar_url: string | null };
  reported: { id: string; username: string; avatar_url: string | null };
  reason: string;
  description: string | null;
  contextType: string;
  contextId: string | null;
  createdAt: string;
}

export default function ReportManageScreen() {
  const { user } = useAuth();
  const { reduceMotion } = useReducedMotion();
  const { success: showSuccess, error: showError, info: showInfo } = useToastHelpers();

  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [userReports, setUserReports] = useState<UserReport[]>([]);
  const [pendingReports, setPendingReports] = useState<PendingReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'blocked' | 'reports' | 'pending'>('blocked');

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [blocked, reports, pending] = await Promise.all([
        getBlockedUsers(user.id),
        getUserReports(user.id),
        getPendingReports(50, 0),
      ]);
      setBlockedUsers(blocked);
      setUserReports(reports);
      setPendingReports(pending);
    } catch (err: any) {
      showError('Error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [user?.id, showError]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleUnblock = async (blockedId: string) => {
    if (!user) return;
    Alert.alert(
      'Unblock User',
      'Are you sure you want to unblock this user? They will be able to interact with you again.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Unblock', style: 'destructive', onPress: async () => {
          try {
            await unblockUser(user.id, blockedId);
            showSuccess('Unblocked', 'User has been unblocked');
            loadData();
          } catch (err: any) {
            showError('Error', err.message);
          }
        }},
      ]
    );
  };

  const handleResolveReport = async (reportId: string) => {
    Alert.alert(
      'Resolve Report',
      'Mark this report as resolved?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Resolve', onPress: async () => {
          try {
            await resolveReport(reportId, 'dismiss', 'User resolved');
            showSuccess('Resolved', 'Report has been resolved');
            loadData();
          } catch (err: any) {
            showError('Error', err.message);
          }
        }},
      ]
    );
  };

  const renderBlockedUser = ({ item }: { item: BlockedUser }) => (
    <MotionCard variant="outlined" style={styles.listItem}>
      <View style={styles.userRow}>
        {item.avatar_url ? (
          <Image source={{ uri: item.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <User color={colors.text.tertiary} size={24} />
          </View>
        )}
        <View style={styles.userInfo}>
          <Text style={styles.username}>@{item.username}</Text>
          <Text style={styles.blockDate}>
            Blocked {new Date(item.blockedAt).toLocaleDateString()}
          </Text>
        </View>
        <MotionButton
          title="Unblock"
          variant="ghost"
          size="sm"
          onPress={() => handleUnblock(item.id)}
        />
      </View>
    </MotionCard>
  );

  const renderReport = ({ item }: { item: UserReport | PendingReport }) => {
    // Determine reported user info based on item type
    const reportedUser = 'reported' in item ? item.reported : { id: item.reportedId, username: item.reportedUsername, avatar_url: item.reportedAvatar };
    const reportedAvatar = reportedUser.avatar_url;
    const reportedUsername = reportedUser.username;
    const status = 'status' in item ? item.status : 'pending';

    return (
      <MotionCard variant="outlined" style={styles.listItem}>
        <View style={styles.reportHeader}>
          <View style={styles.userRow}>
            {reportedAvatar ? (
              <Image source={{ uri: reportedAvatar }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <User color={colors.text.tertiary} size={24} />
              </View>
            )}
            <View style={styles.userInfo}>
              <Text style={styles.username}>@{reportedUsername}</Text>
              <Text style={styles.reportReason}>
                Reason: {item.reason.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </Text>
              <Text style={styles.blockDate}>
                {new Date(item.createdAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
          <View style={styles.statusBadge}>
            <Text style={[
              styles.statusText,
              status === 'pending' && styles.statusPending,
              status === 'reviewed' && styles.statusReviewed,
              status === 'action_taken' && styles.statusAction,
              status === 'dismissed' && styles.statusDismissed,
            ]}>
              {status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </Text>
          </View>
        </View>
        {item.description && (
          <Text style={styles.reportDescription}>"{item.description}"</Text>
        )}
        {activeTab === 'pending' && status === 'pending' && (
          <MotionButton
            title="Resolve"
            variant="primary"
            size="sm"
            onPress={() => handleResolveReport(item.id)}
            style={{ marginTop: spacing.sm, alignSelf: 'flex-start' }}
          />
        )}
      </MotionCard>
    );
  };

  if (!user) {
    return (
      <Screen>
        <ScreenHeader title="Reports & Blocks" />
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Please sign in to manage reports.</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Reports & Blocks" subtitle="Manage your safety settings" />

      {/* Tab Bar */}
      <MotionView
        enterAnimation="slideUp"
        delay={0}
        respectReducedMotion={reduceMotion}
        style={styles.tabBar}
      >
        {(['blocked', 'reports', 'pending'] as const).map((tab) => (
          <MotionButton
            key={tab}
            title={tab.charAt(0).toUpperCase() + tab.slice(1)}
            variant={activeTab === tab ? 'primary' : 'ghost'}
            size="sm"
            onPress={() => setActiveTab(tab)}
            style={styles.tabButton}
          />
        ))}
      </MotionView>

      {loading ? (
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      ) : activeTab === 'blocked' ? (
        <MotionView
          enterAnimation="fade"
          delay={100}
          respectReducedMotion={reduceMotion}
          style={styles.listContainer}
        >
          {blockedUsers.length === 0 ? (
            <View style={styles.emptyState}>
              <Shield color={colors.text.tertiary} size={48} />
              <Text style={styles.emptyText}>No blocked users</Text>
              <Text style={styles.emptySubtext}>Users you block won't be able to contact you</Text>
            </View>
          ) : (
            <FlatList
              data={blockedUsers}
              renderItem={renderBlockedUser}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          )}
        </MotionView>
      ) : activeTab === 'reports' ? (
        <MotionView
          enterAnimation="fade"
          delay={100}
          respectReducedMotion={reduceMotion}
          style={styles.listContainer}
        >
          {userReports.length === 0 ? (
            <View style={styles.emptyState}>
              <FileText color={colors.text.tertiary} size={48} />
              <Text style={styles.emptyText}>No reports submitted</Text>
              <Text style={styles.emptySubtext}>Your submitted reports will appear here</Text>
            </View>
          ) : (
            <FlatList
              data={userReports}
              renderItem={renderReport}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          )}
        </MotionView>
      ) : (
        <MotionView
          enterAnimation="fade"
          delay={100}
          respectReducedMotion={reduceMotion}
          style={styles.listContainer}
        >
          {pendingReports.length === 0 ? (
            <View style={styles.emptyState}>
              <Shield color={colors.text.tertiary} size={48} />
              <Text style={styles.emptyText}>No pending reports</Text>
              <Text style={styles.emptySubtext}>Reports awaiting moderation review</Text>
            </View>
          ) : (
            <FlatList
              data={pendingReports}
              renderItem={renderReport}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          )}
        </MotionView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  tabButton: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  listItem: {
    padding: spacing.md,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
  },
  avatarPlaceholder: {
    backgroundColor: colors.surface.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
    minWidth: 0,
  },
  username: {
    ...typography.bodyLarge,
    color: colors.text.primary,
    fontWeight: '600',
  },
  blockReason: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  blockDate: {
    ...typography.labelSmall,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    minWidth: 80,
    alignItems: 'center',
  },
  statusText: {
    ...typography.labelSmall,
    color: colors.text.onBrand,
    fontWeight: '600',
    textAlign: 'center',
  },
  statusPending: {
    backgroundColor: colors.status.warning,
  },
  statusReviewed: {
    backgroundColor: colors.interactive.primary,
  },
  statusAction: {
    backgroundColor: colors.interactive.primary,
  },
  statusDismissed: {
    backgroundColor: colors.text.tertiary,
  },
  reportDescription: {
    ...typography.bodyMedium,
    color: colors.text.secondary,
    fontStyle: 'italic',
    marginBottom: spacing.xs,
  },
  reportReason: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  reportContext: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    gap: spacing.md,
  },
  emptyText: {
    ...typography.bodyLarge,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  emptySubtext: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    ...typography.bodyMedium,
    color: colors.text.tertiary,
  },
});