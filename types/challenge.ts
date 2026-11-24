export interface Profile {
  id: string;
  username: string;
  avatar_url: string | null;
  points: number;
  created_at?: string;
  onboarding_completed?: boolean;
}

export interface Challenge {
  id: string;
  creator_id: string;
  title: string;
  description: string | null;
  mode: 'battle' | 'group';
  rule: string | null;
  invite_code: string;
  status: 'open' | 'closed';
  created_at: string;
}

export interface SubmissionItem {
  name: string;
  category: string;
  colors: string[];
  image_path: string | null;
}

export interface SubmissionView {
  id: string;
  challenge_id: string;
  user_id: string;
  items: SubmissionItem[];
  caption: string | null;
  created_at: string;
  username: string;
  votes: number;
  voted: boolean;
}

export interface ChallengeDetail {
  challenge: Challenge;
  members: Profile[];
  submissions: SubmissionView[];
  imageUrls: Record<string, string>;
}

export interface Friendship {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: 'pending' | 'accepted';
}

export interface FriendEntry {
  friendship: Friendship;
  other: Profile;
  incoming: boolean;
}
