/**
 * ReportUserModal - Modal for reporting or blocking a user
 * Google Play compliant user safety feature
 */

import React, { useState, useCallback } from 'react';
import { View, Text, TextStyle, StyleProp, ViewStyle, ScrollView, Keyboard } from 'react-native';
import { MotionModal } from '../motion/MotionModal';
import { MotionButton } from '../motion/MotionButton';
import { MotionView } from '../motion/MotionView';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { colors } from '../../constants/colors';
import { spacing, radius } from '../../constants/spacing';
import { typography } from '../../constants/typography';
import { reportUser, blockUser, getUserSafetyInfo } from '../../services/reportService';
import { ReportReason, BlockReason, REPORT_REASONS, BLOCK_REASONS } from '../../types/report';
import { useToastHelpers } from '../motion/Toast';

interface ReportUserModalProps {
  visible: boolean;
  onClose: () => void;
  currentUserId: string;
  targetUserId: string;
  targetUsername: string;
  targetAvatar?: string | null;
  contextType?: 'profile' | 'challenge' | 'submission' | 'comment' | 'message';
  contextId?: string;
}

const ReportUserModal: React.FC<ReportUserModalProps> = ({
  visible,
  onClose,
  currentUserId,
  targetUserId,
  targetUsername,
  targetAvatar,
  contextType = 'profile',
  contextId,
}) => {
  const { reduceMotion } = useReducedMotion();
  const { error: showError, success: showSuccess } = useToastHelpers();

  const [step, setStep] = useState<'reason' | 'details' | 'confirm'>('reason');
  const [selectedReason, setSelectedReason] = useState<ReportReason | BlockReason | null>(null);
  const [description, setDescription] = useState('');
  const [action, setAction] = useState<'report' | 'block'>('report');
  const [loading, setLoading] = useState(false);
  const [safetyInfo, setSafetyInfo] = useState<{
    isBlocked: boolean;
    isBlockedBy: boolean;
    reportCount: number;
    hasActiveReport: boolean;
  } | null>(null);

  // Fetch safety info on mount
  React.useEffect(() => {
    if (visible) {
      loadSafetyInfo();
      setStep('reason');
      setSelectedReason(null);
      setDescription('');
      setAction('report');
    }
  }, [visible]);

  const loadSafetyInfo = async () => {
    try {
      const info = await getUserSafetyInfo(currentUserId, targetUserId);
      setSafetyInfo(info);
    } catch (e) {
      console.error('Failed to load safety info:', e);
    }
  };

  const handleReasonSelect = (reason: ReportReason | BlockReason) => {
    setSelectedReason(reason);
    // For block, go straight to confirm
    if (action === 'block') {
      setStep('confirm');
    } else {
      setStep('details');
    }
  };

  const handleSubmit = async () => {
    if (!selectedReason) return;
    setLoading(true);

    try {
      if (action === 'report') {
        await reportUser({
          reporterId: currentUserId,
          reportedId: targetUserId,
          reason: selectedReason as ReportReason,
          description: description.trim() || undefined,
          contextType,
          contextId,
        });
        showSuccess('Report Submitted', 'Thank you for helping keep our community safe.');
      } else {
        await blockUser({
          blockerId: currentUserId,
          blockedId: targetUserId,
          reason: selectedReason as BlockReason,
        });
        showSuccess('User Blocked', `${targetUsername} has been blocked.`);
      }
      onClose();
    } catch (err: any) {
      showError('Error', err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleActionChange = (newAction: 'report' | 'block') => {
    setAction(newAction);
    setSelectedReason(null);
    setStep('reason');
  };

  const reasons = action === 'report' ? REPORT_REASONS : BLOCK_REASONS;

  const reasonItems = reasons.map((reason) => (
    <TouchableOpacity
      key={reason.value}
      onPress={() => handleReasonSelect(reason.value)}
      style={[
        styles.reasonItem,
        selectedReason === reason.value && styles.reasonItemSelected,
      ]}
      accessibilityRole="radio"
      accessibilityState={{ checked: selectedReason === reason.value }}
      accessibilityLabel={`${reason.label}${reason.description ? `, ${reason.description}` : ''}`}
    >
      <View style={styles.reasonItemContent}>
        <Text style={[
          styles.reasonLabel,
          selectedReason === reason.value && styles.reasonLabelSelected,
        ]}>
          {reason.label}
        </Text>
        <Text style={[
          styles.reasonDescription,
          selectedReason === reason.value && styles.reasonDescriptionSelected,
        ]}>
          {reason.description}
        </Text>
      </View>
      {selectedReason === reason.value && (
        <View style={styles.reasonCheck}>
          <Text style={styles.checkIcon}>✓</Text>
        </View>
      )}
    </TouchableOpacity>
  ));

  // Render based on step
  const renderContent = () => {
    switch (step) {
      case 'reason':
        return (
          <>
            <Text style={styles.stepTitle}>
              {action === 'report' ? 'Why are you reporting' : 'Why are you blocking'} {targetUsername}?
            </Text>
            <Text style={styles.stepSubtitle}>
              {action === 'report'
                ? 'Select the reason that best describes the issue. Your report is anonymous.'
                : 'Blocked users cannot contact you or see your content.'}
            </Text>
            <View style={styles.reasonList}>{reasonItems}</View>
          </>
        );

      case 'details':
        return (
          <>
            <Text style={styles.stepTitle}>Add Details (Optional)</Text>
            <Text style={styles.stepSubtitle}>
              Help us understand better. This information is only seen by our moderation team.
            </Text>
            <View style={styles.textAreaContainer}>
              <Text
                style={[
                  typography.bodyMedium,
                  { color: colors.text.primary },
                ]}
              >
                {REPORT_REASONS.find(r => r.value === selectedReason)?.label || selectedReason}
              </Text>
              <TextInput
                style={styles.textArea}
                multiline
                numberOfLines={5}
                placeholder="Describe what happened..."
                value={description}
                onChangeText={setDescription}
                placeholderTextColor={colors.text.tertiary}
                autoFocus
                blurOnSubmit={false}
              />
            </View>
            <View style={styles.stepActions}>
              <MotionButton
                title="Back"
                variant="ghost"
                size="md"
                onPress={() => setStep('reason')}
              />
              <MotionButton
                title="Continue"
                variant="primary"
                size="md"
                onPress={() => setStep('confirm')}
              />
            </View>
          </>
        );

      case 'confirm':
        return (
          <>
            <View style={styles.confirmCard}>
              {targetAvatar && (
                <View style={styles.avatarWrapper}>
                  <Image source={{ uri: targetAvatar }} style={styles.avatar} />
                </View>
              )}
              <Text style={styles.confirmName}>@{targetUsername}</Text>
              <Text style={styles.confirmAction}>
                {action === 'report'
                  ? `Report for: ${REPORT_REASONS.find(r => r.value === selectedReason)?.label || selectedReason}`
                  : `Block user`}
              </Text>
              {description && (
                <Text style={styles.confirmDescription}>"{description}"</Text>
              )}
            </View>

            <Text style={styles.confirmWarning}>
              {action === 'report'
                ? 'Your report is anonymous. Our team will review it and take appropriate action.'
                : 'Blocked users cannot message you, see your challenges, or interact with your content. You can unblock them later in Settings.'}
            </Text>

            <View style={styles.stepActions}>
              <MotionButton
                title="Cancel"
                variant="ghost"
                size="md"
                onPress={() => setStep(action === 'report' ? 'details' : 'reason')}
              />
              <MotionButton
                title={action === 'report' ? 'Submit Report' : 'Block User'}
                variant={action === 'report' ? 'primary' : 'danger'}
                size="md"
                onPress={handleSubmit}
                loading={loading}
              />
            </View>
          </>
        );
    }
  };

  return (
    <MotionModal
      visible={visible}
      onClose={onClose}
      title={action === 'report' ? 'Report User' : 'Block User'}
      size="md"
      showCloseButton={true}
      hideHeader={false}
    >
      <View style={styles.container}>
        {/* Action Toggle */}
        <View style={styles.actionToggle}>
          <TouchableOpacity
            style={[
              styles.actionToggleButton,
              action === 'report' && styles.actionToggleButtonActive,
            ]}
            onPress={() => handleActionChange('report')}
            accessibilityRole="tab"
            accessibilityState={{ selected: action === 'report' }}
          >
            <Text style={[
              styles.actionToggleLabel,
              action === 'report' && styles.actionToggleLabelActive,
            ]}>
              Report
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.actionToggleButton,
              action === 'block' && styles.actionToggleButtonActive,
            ]}
            onPress={() => handleActionChange('block')}
            accessibilityRole="tab"
            accessibilityState={{ selected: action === 'block' }}
          >
            <Text style={[
              styles.actionToggleLabel,
              action === 'block' && styles.actionToggleLabelActive,
            ]}>
              Block
            </Text>
          </TouchableOpacity>
        </View>

        {/* Safety Warning */}
        {safetyInfo?.isBlockedBy && (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>
              ⚠️ This user has blocked you. You cannot report or block them.
            </Text>
          </View>
        )}

        {safetyInfo?.isBlocked && action === 'block' && (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>
              You have already blocked this user.
            </Text>
          </View>
        )}

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {renderContent()}
        </ScrollView>
      </View>
    </MotionModal>
  );
};

// Need to import these
import { TouchableOpacity, TextInput, Image } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  actionToggle: {
    flexDirection: 'row',
    backgroundColor: colors.surface.tertiary,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.lg,
  },
  actionToggleButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  actionToggleButtonActive: {
    backgroundColor: colors.interactive.primary,
  },
  actionToggleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  actionToggleLabelActive: {
    color: colors.text.onBrand,
  },
  warningBanner: {
    backgroundColor: colors.status.warningBg,
    borderWidth: 1,
    borderColor: colors.status.warningBorder,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  warningText: {
    color: colors.status.warning,
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  stepTitle: {
    ...typography.headlineSmall,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  stepSubtitle: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
  },
  reasonList: {
    gap: spacing.sm,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.surface.secondary,
    borderWidth: 1,
    borderColor: colors.border.primary,
    borderRadius: radius.md,
  },
  reasonItemSelected: {
    borderColor: colors.interactive.primary,
    backgroundColor: colors.brand.light,
  },
  reasonItemContent: {
    flex: 1,
    marginRight: spacing.md,
  },
  reasonLabel: {
    ...typography.labelLarge,
    color: colors.text.primary,
  },
  reasonLabelSelected: {
    color: colors.text.brand,
  },
  reasonDescription: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  reasonDescriptionSelected: {
    color: colors.text.brand,
  },
  reasonCheck: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.interactive.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: {
    color: colors.text.onBrand,
    fontSize: 14,
    fontWeight: 'bold',
  },
  textAreaContainer: {
    marginBottom: spacing.lg,
  },
  textArea: {
    backgroundColor: colors.surface.secondary,
    borderWidth: 1,
    borderColor: colors.border.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 15,
    color: colors.text.primary,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  stepActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  confirmCard: {
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.surface.secondary,
    borderRadius: radius.lg,
    marginBottom: spacing.lg,
  },
  avatarWrapper: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    overflow: 'hidden',
    marginBottom: spacing.md,
    backgroundColor: colors.surface.tertiary,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  confirmName: {
    ...typography.headlineMedium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  confirmAction: {
    ...typography.bodyMedium,
    color: colors.text.brand,
    marginBottom: spacing.xs,
  },
  confirmDescription: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
  confirmWarning: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
});

import { StyleSheet } from 'react-native';

export { ReportUserModal };