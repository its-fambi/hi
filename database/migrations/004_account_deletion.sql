-- ============================================
-- Migration 004: Account Deletion
-- Google Play Compliance: In-app account deletion
-- ============================================

-- Account Deletion Requests Table
CREATE TABLE IF NOT EXISTS account_deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reason TEXT,
  export_requested BOOLEAN NOT NULL DEFAULT TRUE,
  export_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (status IN (
    'pending_verification', 'verified', 'completed', 'cancelled'
  )),
  verified_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_account_deletion_user ON account_deletion_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_account_deletion_status ON account_deletion_requests(status);

-- Add deleted_at to profiles for soft delete tracking
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- RLS Policies
ALTER TABLE account_deletion_requests ENABLE ROW LEVEL SECURITY;

-- Users can view their own deletion requests
CREATE POLICY "Users can view their deletion requests" ON account_deletion_requests
  FOR SELECT USING (auth.uid() = user_id);

-- Users can create deletion requests
CREATE POLICY "Users can create deletion requests" ON account_deletion_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own requests (cancel)
CREATE POLICY "Users can update their deletion requests" ON account_deletion_requests
  FOR UPDATE USING (auth.uid() = user_id);

-- Storage bucket for user data exports
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('user-exports', 'user-exports', FALSE, 52428800, ARRAY['application/json'])
ON CONFLICT (id) DO NOTHING;

-- RLS for user-exports bucket
CREATE POLICY "Users can access their own exports" ON storage.objects
  FOR ALL USING (
    bucket_id = 'user-exports' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_account_deletion_updated_at()
RETURNS TRIGGER
LANGUAGE PLPGSQL
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_update_account_deletion_updated_at ON account_deletion_requests;
CREATE TRIGGER trigger_update_account_deletion_updated_at
  BEFORE UPDATE ON account_deletion_requests
  FOR EACH ROW EXECUTE FUNCTION update_account_deletion_updated_at();

-- Function to securely delete user data (called by admin/service role)
-- This is a helper for the actual deletion process
CREATE OR REPLACE FUNCTION delete_user_data(target_user_id UUID)
RETURNS VOID
LANGUAGE PLPGSQL
SECURITY DEFINER
AS $$
BEGIN
  -- Delete in dependency order
  DELETE FROM votes WHERE voter_id = target_user_id;
  DELETE FROM submissions WHERE user_id = target_user_id;
  DELETE FROM challenge_members WHERE user_id = target_user_id;
  DELETE FROM challenges WHERE creator_id = target_user_id;
  DELETE FROM outfit_items WHERE outfit_id IN (SELECT id FROM outfits WHERE user_id = target_user_id);
  DELETE FROM outfits WHERE user_id = target_user_id;
  DELETE FROM clothing_items WHERE user_id = target_user_id;
  DELETE FROM friendships WHERE requester_id = target_user_id OR addressee_id = target_user_id;
  DELETE FROM user_blocks WHERE blocker_id = target_user_id OR blocked_id = target_user_id;
  DELETE FROM user_reports WHERE reporter_id = target_user_id OR reported_id = target_user_id;
  DELETE FROM account_deletion_requests WHERE user_id = target_user_id;

  -- Soft delete profile (anonymize)
  UPDATE profiles SET
    username = 'deleted_' || substr(target_user_id::text, 1, 8),
    avatar_url = NULL,
    deleted_at = NOW()
  WHERE id = target_user_id;
END;
$$;

-- Grant permissions
GRANT SELECT, INSERT, UPDATE ON account_deletion_requests TO authenticated;

COMMENT ON TABLE account_deletion_requests IS 'Account deletion requests for Google Play compliance. Users can request deletion and export their data.';
COMMENT ON COLUMN profiles.deleted_at IS 'Timestamp when account was deleted (soft delete)';