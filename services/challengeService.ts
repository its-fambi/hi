import { supabase } from '../lib/supabase';
import { makeInviteCode } from '../lib/utils';
import { ClothingItem } from '../types/clothing';
import {
  Challenge, ChallengeDetail, FriendEntry, Friendship, Profile, SubmissionItem, SubmissionView,
} from '../types/challenge';
import { signPaths } from './closetService';

export async function createChallenge(
  userId: string,
  input: { title: string; description: string; mode: 'battle' | 'group'; rule: string },
): Promise<Challenge> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await supabase
      .from('challenges')
      .insert({ ...input, creator_id: userId, invite_code: makeInviteCode() })
      .select()
      .single();
    if (error) {
      if (error.code === '23505') continue; // invite code collision, retry
      throw error;
    }
    const { error: mErr } = await supabase.from('challenge_members').insert({ challenge_id: data.id, user_id: userId });
    if (mErr) throw mErr;
    return data as Challenge;
  }
  throw new Error('Could not generate a unique invite code. Try again.');
}

export async function joinChallenge(code: string): Promise<string> {
  const { data, error } = await supabase.rpc('join_challenge', { code });
  if (error) throw error;
  return data as string;
}

export async function listMyChallenges(): Promise<Challenge[]> {
  const { data, error } = await supabase.from('challenges').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Challenge[];
}

export async function getChallengeDetail(id: string, myId: string): Promise<ChallengeDetail> {
  const { data: challenge, error } = await supabase.from('challenges').select('*').eq('id', id).single();
  if (error) throw error;

  const { data: memberRows, error: mErr } = await supabase
    .from('challenge_members')
    .select('profiles(id, username, avatar_url, points)')
    .eq('challenge_id', id);
  if (mErr) throw mErr;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const members = ((memberRows ?? []) as any[]).map((r) => r.profiles as Profile).filter(Boolean);
  const nameById = new Map(members.map((m) => [m.id, m.username]));

  const { data: subs, error: sErr } = await supabase.from('submissions').select('*').eq('challenge_id', id);
  if (sErr) throw sErr;
  const subRows = (subs ?? []) as Omit<SubmissionView, 'username' | 'votes' | 'voted'>[];

  let votes: { submission_id: string; voter_id: string }[] = [];
  if (subRows.length) {
    const { data: v, error: vErr } = await supabase
      .from('votes')
      .select('submission_id, voter_id')
      .in('submission_id', subRows.map((s) => s.id));
    if (vErr) throw vErr;
    votes = v ?? [];
  }

  const submissions: SubmissionView[] = subRows.map((s) => ({
    ...s,
    username: nameById.get(s.user_id) ?? 'Unknown',
    votes: votes.filter((v) => v.submission_id === s.id).length,
    voted: votes.some((v) => v.submission_id === s.id && v.voter_id === myId),
  }));

  const imageUrls = await signPaths(submissions.flatMap((s) => s.items.map((i) => i.image_path ?? '')));
  return { challenge: challenge as Challenge, members, submissions, imageUrls };
}

export async function submitOutfit(challengeId: string, userId: string, items: ClothingItem[], caption: string) {
  const snapshot: SubmissionItem[] = items.map((i) => ({
    name: i.name, category: i.category, colors: i.colors, image_path: i.image_path,
  }));
  const { error } = await supabase
    .from('submissions')
    .insert({ challenge_id: challengeId, user_id: userId, items: snapshot, caption: caption || null });
  if (error) {
    if (error.code === '23505') throw new Error('You already submitted an outfit to this challenge.');
    throw error;
  }
}

export async function castVote(submissionId: string, userId: string) {
  const { error } = await supabase.from('votes').insert({ submission_id: submissionId, voter_id: userId });
  if (error) throw error;
}

export async function removeVote(submissionId: string, userId: string) {
  const { error } = await supabase.from('votes').delete().eq('submission_id', submissionId).eq('voter_id', userId);
  if (error) throw error;
}

export async function closeChallenge(id: string) {
  const { error } = await supabase.from('challenges').update({ status: 'closed' }).eq('id', id);
  if (error) throw error;
}

export async function leaderboard(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles').select('id, username, avatar_url, points').order('points', { ascending: false }).limit(20);
  if (error) throw error;
  return (data ?? []) as Profile[];
}

// ---------- Friends ----------
export async function listFriends(myId: string): Promise<FriendEntry[]> {
  const { data, error } = await supabase.from('friendships').select('*');
  if (error) throw error;
  const rows = (data ?? []) as Friendship[];
  if (!rows.length) return [];
  const otherIds = rows.map((r) => (r.requester_id === myId ? r.addressee_id : r.requester_id));
  const { data: profs, error: pErr } = await supabase
    .from('profiles').select('id, username, avatar_url, points').in('id', otherIds);
  if (pErr) throw pErr;
  const byId = new Map(((profs ?? []) as Profile[]).map((p) => [p.id, p]));
  return rows
    .map((r) => {
      const other = byId.get(r.requester_id === myId ? r.addressee_id : r.requester_id);
      return other ? { friendship: r, other, incoming: r.addressee_id === myId } : null;
    })
    .filter((x): x is FriendEntry => x !== null);
}

export async function sendFriendRequest(myId: string, username: string) {
  const { data, error } = await supabase.from('profiles').select('id').ilike('username', username.trim()).maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('No user with that username.');
  if (data.id === myId) throw new Error("You can't add yourself.");
  const { error: iErr } = await supabase.from('friendships').insert({ requester_id: myId, addressee_id: data.id });
  if (iErr) {
    if (iErr.code === '23505') throw new Error('Request already exists.');
    throw iErr;
  }
}

export async function acceptFriend(id: string) {
  const { error } = await supabase.from('friendships').update({ status: 'accepted' }).eq('id', id);
  if (error) throw error;
}

export async function removeFriendship(id: string) {
  const { error } = await supabase.from('friendships').delete().eq('id', id);
  if (error) throw error;
}
