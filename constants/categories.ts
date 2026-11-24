import { Category } from '../types/clothing';

export const CATEGORIES: Category[] = ['tops', 'bottoms', 'shoes', 'accessories'];
export const CATEGORY_LABELS: Record<Category, string> = {
  tops: 'Tops',
  bottoms: 'Bottoms',
  shoes: 'Shoes',
  accessories: 'Accessories',
};

export const COLOR_OPTIONS: { name: string; hex: string }[] = [
  { name: 'black', hex: '#111111' },
  { name: 'white', hex: '#F5F5F5' },
  { name: 'grey', hex: '#8A8A8A' },
  { name: 'beige', hex: '#D8C3A5' },
  { name: 'cream', hex: '#F3E9D2' },
  { name: 'brown', hex: '#7B4B2A' },
  { name: 'navy', hex: '#1C2A5A' },
  { name: 'denim', hex: '#4A6FA5' },
  { name: 'red', hex: '#D64545' },
  { name: 'orange', hex: '#F08A24' },
  { name: 'yellow', hex: '#F2C94C' },
  { name: 'green', hex: '#3F9B63' },
  { name: 'blue', hex: '#3B82F6' },
  { name: 'purple', hex: '#8B5CF6' },
  { name: 'pink', hex: '#EC7FB1' },
];

export const colorHex = (name: string) => COLOR_OPTIONS.find((c) => c.name === name)?.hex ?? '#888';

export const OCCASIONS = ['casual', 'work', 'date', 'party', 'sport', 'formal'] as const;
export type Occasion = (typeof OCCASIONS)[number];

export const STYLE_TAGS = [...OCCASIONS, 'streetwear', 'vintage', 'minimal', 'cozy'];
