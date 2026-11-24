import { supabase } from '../lib/supabase';

export async function updateUsername(userId: string, username: string): Promise<void> {
  const { error } = await supabase.from('profiles').update({ username }).eq('id', userId);
  if (error) throw error;
}

export async function uploadAvatar(userId: string, uri: string): Promise<string> {
  const res = await fetch(uri);
  const body = await res.arrayBuffer();
  const contentType = res.headers.get('content-type') || 'image/jpeg';
  const path = `${userId}/avatar-${Date.now()}.jpg`;
  const { error } = await supabase.storage.from('avatars').upload(path, body, { contentType });
  if (error) throw error;
  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  const { error: e2 } = await supabase.from('profiles').update({ avatar_url: data.publicUrl }).eq('id', userId);
  if (e2) throw e2;
  return data.publicUrl;
}
