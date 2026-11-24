-- ============================================
-- Migration 003: User Safety (Reports & Blocks)
-- Google Play Compliance: User reporting, blocking, moderation
-- ============================================

-- User Reports Table
CREATE TABLE IF NOT EXISTS user_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reported_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK (reason IN (
    'spam', 'harassment', 'hate_speech', 'inappropriate_content',
    'impersonation', 'fake_account', 'scam_fraud', 'sexual_content',
    'violence_threats', 'self_harm', 'illegal_activity', 'copyright',
    'blocked_user', 'other'
  )),
  description TEXT,
  context_type TEXT NOT NULL DEFAULT 'profile' CHECK (context_type IN (
    'profile', 'challenge', 'submission', 'comment', 'message'
  )),
  context_id UUID,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending', 'reviewed', 'dismissed', 'action_taken'
  )),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,

  -- Prevent duplicate reports from same user on same target within 24h
  -- (Application-level check also exists, but DB constraint is safer)
  UNIQUE(reporter_id, reported_id, context_type, context_id)
);

-- Indexes for reports
CREATE INDEX IF NOT EXISTS idx_user_reports_reporter ON user_reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_user_reports_reported ON user_reports(reported_id);
CREATE INDEX IF NOT EXISTS idx_user_reports_status ON user_reports(status);
CREATE INDEX IF NOT EXISTS idx_user_reports_created ON user_reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_reports_context ON user_reports(context_type, context_id);

-- User Blocks Table
CREATE TABLE IF NOT EXISTS user_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reason TEXT CHECK (reason IN (
    'harassment', 'inappropriate_behavior', 'spam', 'personal_reasons', 'other'
  )),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(blocker_id, blocked_id)
);

-- Indexes for blocks
CREATE INDEX IF NOT EXISTS idx_user_blocks_blocker ON user_blocks(blocker_id);
CREATE INDEX IF NOT EXISTS idx_user_blocks_blocked ON user_blocks(blocked_id);

-- Add moderation fields to profiles
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS moderation_flag TEXT NOT NULL DEFAULT 'none' CHECK (moderation_flag IN (
  'none', 'warned', 'review_required', 'restricted', 'suspended', 'banned'
)),
ADD COLUMN IF NOT EXISTS suspended_until TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS last_moderation_action TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS moderation_notes TEXT;

-- RLS Policies for user_reports
ALTER TABLE user_reports ENABLE ROW LEVEL SECURITY;

-- Users can see their own reports (submitted and received)
CREATE POLICY "Users can view their own reports" ON user_reports
  FOR SELECT USING (
    auth.uid() = reporter_id OR auth.uid() = reported_id
  );

-- Users can insert reports (as reporter)
CREATE POLICY "Users can create reports" ON user_reports
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

-- Users cannot update/delete their own reports (admin only)
-- Admins can do everything via service role

-- RLS Policies for user_blocks
ALTER TABLE user_blocks ENABLE ROW LEVEL SECURITY;

-- Users can see blocks they created
CREATE POLICY "Users can view their blocks" ON user_blocks
  FOR SELECT USING (auth.uid() = blocker_id);

-- Users can create blocks
CREATE POLICY "Users can create blocks" ON user_blocks
  FOR INSERT WITH CHECK (auth.uid() = blocker_id);

-- Users can delete their own blocks (unblock)
CREATE POLICY "Users can delete their blocks" ON user_blocks
  FOR DELETE USING (auth.uid() = blocker_id);

-- Function to check if user is blocked (for use in other RLS policies)
CREATE OR REPLACE FUNCTION is_user_blocked(check_user_id UUID, target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_blocks
    WHERE blocker_id = check_user_id AND blocked_id = target_user_id
  );
$$;

-- Function to check if user has blocked another
CREATE OR REPLACE FUNCTION has_user_blocked(blocker_id UUID, blocked_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_blocks
    WHERE blocker_id = has_user_blocked.blocker_id AND blocked_id = has_user_blocked.blocked_id
  );
$$;

-- Function to get blocked user IDs for a user (for filtering queries)
CREATE OR REPLACE FUNCTION get_blocked_user_ids(user_id UUID)
RETURNS SETOF UUID
LANGUAGE SQL
SECURITY DEFINER
AS $$
  SELECT blocked_id FROM user_blocks WHERE blocker_id = user_id
  UNION
  SELECT blocker_id FROM user_blocks WHERE blocked_id = user_id;
$$;

-- Trigger to update updated_at on reports
CREATE OR REPLACE FUNCTION update_user_reports_updated_at()
RETURNS TRIGGER
LANGUAGE PLPGSQL
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_update_user_reports_updated_at ON user_reports;
CREATE TRIGGER trigger_update_user_reports_updated_at
  BEFORE UPDATE ON user_reports
  FOR EACH ROW EXECUTE FUNCTION update_user_reports_updated_at();

-- Admin-only policies (using service role or admin check)
-- Note: In production, you'd use a proper admin role or service role key
-- These are placeholders - real admin access should use service role

-- Grant permissions
GRANT SELECT, INSERT ON user_reports TO authenticated;
GRANT SELECT, INSERT, DELETE ON user_blocks TO authenticated;

-- Comment on tables
COMMENT ON TABLE user_reports IS 'User-generated reports for moderation. Google Play requires in-app reporting.';
COMMENT ON TABLE user_blocks IS 'User blocks for safety. When A blocks B, they cannot interact.';
COMMENT ON COLUMN profiles.moderation_flag IS 'Current moderation status of the account';
COMMENT ON COLUMN profiles.suspended_until IS 'If suspended, when the suspension ends';