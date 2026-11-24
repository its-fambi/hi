export type Category = 'tops' | 'bottoms' | 'shoes' | 'accessories';

export interface ClothingItem {
  id: string;
  user_id: string;
  name: string;
  category: Category;
  colors: string[];
  style_tags: string[];
  image_path: string | null;
  is_favorite: boolean;
  times_worn: number;
  created_at: string;
  image_url?: string; // signed URL, filled client-side
}

export interface ClothingInput {
  name: string;
  category: Category;
  colors: string[];
  style_tags: string[];
  image_path: string | null;
}
