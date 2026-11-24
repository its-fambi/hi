/**
 * Report & Block Service
 * Handles user reporting, blocking, and moderation
 * Compliant with Google Play requirements for user safety
 */

import { supabase } from '../lib/supabase';
import { ReportReason, BlockReason } from '../types/report';

export interface ReportUserInput {
  reporterId: string;
  reportedId: string;
  reason: ReportReason;
  description?: string;
  contextType?: 'profile' | 'challenge' | 'submission' | 'comment' | 'message';
  contextId?: string;
}

export interface BlockUserInput {
  blockerId: string;
  blockedId: string;
  reason?: BlockReason;
}

export interface ReportResult {
  id: string;
  status: 'pending' | 'reviewed' | 'dismissed' | 'action_taken';
  createdAt: string;
}

export interface BlockResult {
  id: string;
  createdAt: string;
}

export interface UserSafetyInfo {
  isBlocked: boolean;
  isBlockedBy: boolean;
  blockId?: string;
  reportCount: number;
  hasActiveReport: boolean;
}

/**
 * Report a user for inappropriate behavior
 */
export async function reportUser(input: ReportUserInput): Promise<ReportResult> {
  // Prevent self-reporting
  if (input.reporterId === input.reportedId) {
    throw new Error('You cannot report yourself.');
  }

  // Check if already reported recently (prevent spam)
  const { data: existingReport } = await supabase
    .from('user_reports')
    .select('id, created_at')
    .eq('reporter_id', input.reporterId)
    .eq('reported_id', input.reportedId)
    .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()) // Last 24 hours
    .maybeSingle();

  if (existingReport) {
    throw new Error('You have already reported this user recently.');
  }

  const { data, error } = await supabase
    .from('user_reports')
    .insert({
      reporter_id: input.reporterId,
      reported_id: input.reportedId,
      reason: input.reason,
      description: input.description?.trim() || null,
      context_type: input.contextType || 'profile',
      context_id: input.contextId || null,
      status: 'pending',
    })
    .select('id, status, created_at')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('Report already exists.');
    }
    throw error;
  }

  // Check if this user has multiple reports - auto-escalate
  await checkAndEscalateReports(input.reportedId);

  return {
    id: data.id,
    status: data.status,
    createdAt: data.created_at,
  };
}

/**
 * Block a user
 */
export async function blockUser(input: BlockUserInput): Promise<BlockResult> {
  if (input.blockerId === input.blockedId) {
    throw new Error('You cannot block yourself.');
  }

  // Check if already blocked
  const { data: existing } = await supabase
    .from('user_blocks')
    .select('id')
    .eq('blocker_id', input.blockerId)
    .eq('blocked_id', input.blockedId)
    .maybeSingle();

  if (existing) {
    throw new Error('User is already blocked.');
  }

  // Remove any existing friendship
  await supabase
    .from('friendships')
    .delete()
    .or(`and(requester_id.eq.${input.blockerId},addressee_id.eq.${input.blockedId}),and(requester_id.eq.${input.blockedId},addressee_id.eq.${input.blockerId})`);

  // Remove any pending friend requests
  await supabase
    .from('friend_requests')
    .delete()
    .or(`and(requester_id.eq.${input.blockerId},addressee_id.eq.${input.blockedId}),and(requester_id.eq.${input.blockedId},addressee_id.eq.${input.blockerId})`);

  const { data, error } = await supabase
    .from('user_blocks')
    .insert({
      blocker_id: input.blockerId,
      blocked_id: input.blockedId,
      reason: input.reason || null,
    })
    .select('id, created_at')
    .single();

  if (error) throw error;

  // Also create a report for blocking (for moderation tracking)
  await supabase.from('user_reports').insert({
    reporter_id: input.blockerId,
    reported_id: input.blockedId,
    reason: 'blocked_user',
    description: 'User blocked by reporter',
    context_type: 'profile',
    status: 'action_taken',
  });

  return {
    id: data.id,
    createdAt: data.created_at,
  };
}

/**
 * Unblock a user
 */
export async function unblockUser(blockerId: string, blockedId: string): Promise<void> {
  const { error } = await supabase
    .from('user_blocks')
    .delete()
    .eq('blocker_id', blockerId)
    .eq('blocked_id', blockedId);

  if (error) throw error;
}

/**
 * Check if user A has blocked user B
 */
export async function isBlocked(blockerId: string, blockedId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('user_blocks')
    .select('id')
    .eq('blocker_id', blockerId)
    .eq('blocked_id', blockedId)
    .maybeSingle();

  if (error) throw error;
  return !!data;
}

/**
 * Get safety info between two users
 */
export async function getUserSafetyInfo(currentUserId: string, targetUserId: string): Promise<UserSafetyInfo> {
  if (currentUserId === targetUserId) {
    return {
      isBlocked: false,
      isBlockedBy: false,
      reportCount: 0,
      hasActiveReport: false,
    };
  }

  const [blockResult, blockedByResult, reportCountResult, activeReportResult] = await Promise.all([
    // Check if current user blocked target
    supabase.from('user_blocks').select('id').eq('blocker_id', currentUserId).eq('blocked_id', targetUserId).maybeSingle(),
    // Check if target blocked current user
    supabase.from('user_blocks').select('id').eq('blocker_id', targetUserId).eq('blocked_id', currentUserId).maybeSingle(),
    // Get report count on target
    supabase.from('user_reports').select('id', { count: 'exact' }).eq('reported_id', targetUserId).eq('status', 'pending'),
    // Check if current user has active report on target
    supabase.from('user_reports').select('id').eq('reporter_id', currentUserId).eq('reported_id', targetUserId).eq('status', 'pending').maybeSingle(),
  ]);

  if (blockResult.error) throw blockResult.error;
  if (blockedByResult.error) throw blockedByResult.error;
  if (reportCountResult.error) throw reportCountResult.error;
  if (activeReportResult.error) throw activeReportResult.error;

  return {
    isBlocked: !!blockResult.data,
    isBlockedBy: !!blockedByResult.data,
    blockId: blockResult.data?.id,
    reportCount: reportCountResult.count || 0,
    hasActiveReport: !!activeReportResult.data,
  };
}

/**
 * Get list of blocked users
 */
export async function getBlockedUsers(userId: string): Promise<Array<{ id: string; username: string; avatar_url: string | null; blockedAt: string }>> {
  const { data, error } = await supabase
    .from('user_blocks')
    .select(`
      id,
      created_at,
      blocked:profiles!user_blocks_blocked_id_fkey(id, username, avatar_url)
    `)
    .eq('blocker_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data ?? []).map((row: any) => ({
    id: row.blocked.id,
    username: row.blocked.username,
    avatar_url: row.blocked.avatar_url,
    blockedAt: row.created_at,
  }));
}

/**
 * Get user's reports (for profile/settings)
 */
export async function getUserReports(userId: string): Promise<Array<{
  id: string;
  reportedId: string;
  reportedUsername: string;
  reportedAvatar: string | null;
  reason: ReportReason;
  description: string | null;
  status: string;
  createdAt: string;
}>> {
  const { data, error } = await supabase
    .from('user_reports')
    .select(`
      id,
      reason,
      description,
      status,
      created_at,
      reported:profiles!user_reports_reported_id_fkey(id, username, avatar_url)
    `)
    .eq('reporter_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data ?? []).map((row: any) => ({
    id: row.id,
    reportedId: row.reported.id,
    reportedUsername: row.reported.username,
    reportedAvatar: row.reported.avatar_url,
    reason: row.reason,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
  }));
}

/**
 * Check if user has too many reports and escalate
 */
async function checkAndEscalateReports(userId: string): Promise<void> {
  const { count, error } = await supabase
    .from('user_reports')
    .select('id', { count: 'exact' })
    .eq('reported_id', userId)
    .eq('status', 'pending');

  if (error) return; // Fail silently

  // If 5+ pending reports, flag for review
  if ((count ?? 0) >= 5) {
    await supabase
      .from('profiles')
      .update({ moderation_flag: 'review_required' })
      .eq('id', userId);
  }

  // If 10+ pending reports, temporary restriction
  if ((count ?? 0) >= 10) {
    await supabase
      .from('profiles')
      .update({ moderation_flag: 'restricted' })
      .eq('id', userId);
  }
}

/**
 * Admin: Get all pending reports
 */
export async function getPendingReports(limit = 50, offset = 0): Promise<Array<{
  id: string;
  reporter: { id: string; username: string; avatar_url: string | null };
  reported: { id: string; username: string; avatar_url: string | null };
  reason: ReportReason;
  description: string | null;
  contextType: string;
  contextId: string | null;
  createdAt: string;
}>> {
  const { data, error } = await supabase
    .from('user_reports')
    .select(`
      id,
      reason,
      description,
      context_type,
      context_id,
      created_at,
      reporter:profiles!user_reports_reporter_id_fkey(id, username, avatar_url),
      reported:profiles!user_reports_reported_id_fkey(id, username, avatar_url)
    `)
    .eq('status', 'pending')
    .order('created_at', { ascending: true })
    .range(offset, offset + limit - 1);

  if (error) throw error;

  return (data ?? []).map((row: any) => ({
    id: row.id,
    reporter: row.reporter,
    reported: row.reported,
    reason: row.reason,
    description: row.description,
    contextType: row.context_type,
    contextId: row.context_id,
    createdAt: row.created_at,
  }));
}

/**
 * Admin: Resolve a report
 */
export async function resolveReport(
  reportId: string,
  action: 'dismiss' | 'warn' | 'suspend' | 'ban',
  adminNotes?: string
): Promise<void> {
  const { data: report, error: fetchError } = await supabase
    .from('user_reports')
    .select('reported_id')
    .eq('id', reportId)
    .single();

  if (fetchError) throw fetchError;

  const { error: updateError } = await supabase
    .from('user_reports')
    .update({
      status: action === 'dismiss' ? 'dismissed' : 'action_taken',
      admin_notes: adminNotes || null,
      resolved_at: new Date().toISOString(),
    })
    .eq('id', reportId);

  if (updateError) throw updateError;

  // Take action on reported user
  if (action !== 'dismiss') {
    const updates: any = {};
    switch (action) {
      case 'warn':
        updates.moderation_flag = 'warned';
        break;
      case 'suspend':
        updates.moderation_flag = 'suspended';
        updates.suspended_until = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days
        break;
      case 'ban':
        updates.moderation_flag = 'banned';
        break;
    }

    await supabase.from('profiles').update(updates).eq('id', report.reported_id);
  }
}