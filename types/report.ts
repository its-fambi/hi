/**
 * Report & Block Types
 * Type definitions for user safety features
 */

// Report reasons aligned with Google Play policies
export type ReportReason =
  | 'spam'
  | 'harassment'
  | 'hate_speech'
  | 'inappropriate_content'
  | 'impersonation'
  | 'fake_account'
  | 'scam_fraud'
  | 'sexual_content'
  | 'violence_threats'
  | 'self_harm'
  | 'illegal_activity'
  | 'copyright'
  | 'blocked_user' // Internal: when user blocks another
  | 'other';

export type BlockReason =
  | 'harassment'
  | 'inappropriate_behavior'
  | 'spam'
  | 'personal_reasons'
  | 'other';

export type ReportStatus = 'pending' | 'reviewed' | 'dismissed' | 'action_taken';

export type ModerationAction = 'dismiss' | 'warn' | 'suspend' | 'ban';

export type ModerationFlag =
  | 'none'
  | 'warned'
  | 'review_required'
  | 'restricted'
  | 'suspended'
  | 'banned';

export interface UserReport {
  id: string;
  reporter_id: string;
  reported_id: string;
  reason: ReportReason;
  description: string | null;
  context_type: 'profile' | 'challenge' | 'submission' | 'comment' | 'message';
  context_id: string | null;
  status: ReportStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}

export interface UserBlock {
  id: string;
  blocker_id: string;
  blocked_id: string;
  reason: BlockReason | null;
  created_at: string;
}

export interface ReportWithProfiles extends UserReport {
  reporter: {
    id: string;
    username: string;
    avatar_url: string | null;
  };
  reported: {
    id: string;
    username: string;
    avatar_url: string | null;
  };
}

export interface BlockWithProfile extends UserBlock {
  blocked: {
    id: string;
    username: string;
    avatar_url: string | null;
  };
}

export interface UserSafetyInfo {
  isBlocked: boolean;
  isBlockedBy: boolean;
  blockId?: string;
  reportCount: number;
  hasActiveReport: boolean;
}

// Report reason metadata for UI
export const REPORT_REASONS: Array<{
  value: ReportReason;
  label: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}> = [
  {
    value: 'spam',
    label: 'Spam',
    description: 'Unwanted promotional or repetitive content',
    severity: 'low',
  },
  {
    value: 'harassment',
    label: 'Harassment',
    description: 'Targeted abuse, bullying, or intimidation',
    severity: 'high',
  },
  {
    value: 'hate_speech',
    label: 'Hate Speech',
    description: 'Content attacking protected groups',
    severity: 'critical',
  },
  {
    value: 'inappropriate_content',
    label: 'Inappropriate Content',
    description: 'Sexually explicit or offensive material',
    severity: 'high',
  },
  {
    value: 'impersonation',
    label: 'Impersonation',
    description: 'Pretending to be someone else',
    severity: 'medium',
  },
  {
    value: 'fake_account',
    label: 'Fake Account',
    description: 'Bot or inauthentic profile',
    severity: 'medium',
  },
  {
    value: 'scam_fraud',
    label: 'Scam or Fraud',
    description: 'Attempting to deceive or steal',
    severity: 'critical',
  },
  {
    value: 'sexual_content',
    label: 'Sexual Content',
    description: 'Explicit sexual material',
    severity: 'critical',
  },
  {
    value: 'violence_threats',
    label: 'Violence or Threats',
    description: 'Threats of physical harm',
    severity: 'critical',
  },
  {
    value: 'self_harm',
    label: 'Self-Harm',
    description: 'Encouraging or depicting self-harm',
    severity: 'critical',
  },
  {
    value: 'illegal_activity',
    label: 'Illegal Activity',
    description: 'Promoting illegal acts',
    severity: 'critical',
  },
  {
    value: 'copyright',
    label: 'Copyright Violation',
    description: 'Unauthorized use of intellectual property',
    severity: 'medium',
  },
  {
    value: 'other',
    label: 'Other',
    description: 'Something not listed here',
    severity: 'low',
  },
];

export const BLOCK_REASONS: Array<{
  value: BlockReason;
  label: string;
  description: string;
}> = [
  {
    value: 'harassment',
    label: 'Harassment',
    description: 'They are harassing or bullying me',
  },
  {
    value: 'inappropriate_behavior',
    label: 'Inappropriate Behavior',
    description: 'Their behavior makes me uncomfortable',
  },
  {
    value: 'spam',
    label: 'Spam',
    description: 'They keep sending unwanted messages',
  },
  {
    value: 'personal_reasons',
    label: 'Personal Reasons',
    description: 'I prefer not to interact with them',
  },
  {
    value: 'other',
    label: 'Other',
    description: 'Another reason not listed',
  },
];

// Helper functions
export function getReportReasonLabel(reason: ReportReason): string {
  return REPORT_REASONS.find((r) => r.value === reason)?.label || reason;
}

export function getReportReasonSeverity(reason: ReportReason): 'low' | 'medium' | 'high' | 'critical' {
  return REPORT_REASONS.find((r) => r.value === reason)?.severity || 'low';
}

export function getBlockReasonLabel(reason: BlockReason): string {
  return BLOCK_REASONS.find((r) => r.value === reason)?.label || reason;
}