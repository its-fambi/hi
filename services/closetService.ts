import { supabase } from '../lib/supabase';
import { ClothingInput, ClothingItem } from '../types/clothing';

export const CLOTHES_BUCKET = 'clothes';

export async function signPaths(paths: string[]): Promise<Record<string, string>> {
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return {};
  const { data, error } = await supabase.storage.from(CLOTHES_BUCKET).createSignedUrls(unique, 3600);
  if (error) throw error;
  const map: Record<string, string> = {};
  data?.forEach((d) => {
    if (d.path && d.signedUrl) map[d.path] = d.signedUrl;
  });
  return map;
}

export async function listItems(): Promise<ClothingItem[]> {
  const { data, error } = await supabase.from('clothing_items').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  const items = (data ?? []) as ClothingItem[];
  const urls = await signPaths(items.map((i) => i.image_path ?? ''));
  return items.map((i) => ({ ...i, image_url: i.image_path ? urls[i.image_path] : undefined }));
}

export async function uploadImage(userId: string, uri: string): Promise<string> {
  const res = await fetch(uri);
  const body = await res.arrayBuffer();
  const contentType = res.headers.get('content-type') || 'image/jpeg';
  const ext = contentType.includes('png') ? 'png' : contentType.includes('webp') ? 'webp' : 'jpg';
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(CLOTHES_BUCKET).upload(path, body, { contentType });
  if (error) throw error;
  return path;
}

export async function addItem(userId: string, input: ClothingInput): Promise<void> {
  const { error } = await supabase.from('clothing_items').insert({ ...input, user_id: userId });
  if (error) throw error;
}

export async function updateItem(id: string, patch: Partial<ClothingInput>): Promise<void> {
  const { error } = await supabase.from('clothing_items').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteItem(item: ClothingItem): Promise<void> {
  const { error } = await supabase.from('clothing_items').delete().eq('id', item.id);
  if (error) throw error;
  if (item.image_path) await supabase.storage.from(CLOTHES_BUCKET).remove([item.image_path]);
}

export async function setFavorite(id: string, value: boolean): Promise<void> {
  const { error } = await supabase.from('clothing_items').update({ is_favorite: value }).eq('id', id);
  if (error) throw error;
}

export async function markWorn(items: ClothingItem[]): Promise<void> {
  await Promise.all(
    items.map((i) => supabase.from('clothing_items').update({ times_worn: i.times_worn + 1 }).eq('id', i.id)),
  );
}
