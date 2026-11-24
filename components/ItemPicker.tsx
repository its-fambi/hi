// Shared helpers for turning saved outfits into item lists.
import { ClothingItem } from '../types/clothing';
import { Outfit } from '../types/outfit';

export function outfitItems(outfit: Outfit, items: ClothingItem[]): ClothingItem[] {
  const byId = new Map(items.map((i) => [i.id, i]));
  return outfit.item_ids.map((id) => byId.get(id)).filter((x): x is ClothingItem => Boolean(x));
}
