import { ClothingItem } from './clothing';
import { Occasion } from '../constants/categories';

export interface Outfit {
  id: string;
  user_id: string;
  name: string;
  item_ids: string[];
  occasion: string | null;
  created_at: string;
}

export type RouletteMode = 'random' | 'chaos' | 'ai' | 'battle' | 'group';

export interface GeneratedOutfit {
  items: ClothingItem[];
  mode: RouletteMode;
  rule?: string;
  score: number;
  notes: string[];
}

export interface StylistContext {
  occasion?: Occasion;
  weather?: { tempC: number; rain: boolean };
}
