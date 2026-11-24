import { supabase } from '../lib/supabase';
import { Outfit } from '../types/outfit';

export async function saveOutfit(
  userId: string,
  input: { name: string; item_ids: string[]; occasion?: string | null },
): Promise<void> {
  const { error } = await supabase.from('outfits').insert({ ...input, user_id: userId });
  if (error) throw error;
}

export async function listOutfits(): Promise<Outfit[]> {
  const { data, error } = await supabase.from('outfits').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Outfit[];
}

export async function deleteOutfit(id: string): Promise<void> {
  const { error } = await supabase.from('outfits').delete().eq('id', id);
  if (error) throw error;
}
