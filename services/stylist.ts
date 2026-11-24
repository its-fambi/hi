// Free, rule-based styling engine. Swap `setStylist()` for a real AI provider later
// without touching any screen: screens only call getStylist().suggest(...).
import { ClothingItem, Category } from '../types/clothing';
import { GeneratedOutfit, StylistContext } from '../types/outfit';
import { Occasion } from '../constants/categories';
import { pick, Rng } from '../lib/utils';

const NEUTRALS = new Set(['black', 'white', 'grey', 'beige', 'navy', 'brown', 'cream', 'denim']);
const CHARACTERS = ['a space pirate', 'a 1920s detective', 'a medieval royal', 'a deep-sea explorer', 'a retro pop star', 'a mountain wizard'];

type Pools = Record<Category, ClothingItem[]>;

function byCategory(items: ClothingItem[]): Pools {
  const m: Pools = { tops: [], bottoms: [], shoes: [], accessories: [] };
  items.forEach((i) => m[i.category].push(i));
  return m;
}

export function missingCategories(items: ClothingItem[]): Category[] {
  const m = byCategory(items);
  return (['tops', 'bottoms', 'shoes'] as Category[]).filter((c) => m[c].length === 0);
}

export function randomOutfit(items: ClothingItem[], rng: Rng = Math.random): ClothingItem[] {
  const m = byCategory(items);
  const out = [pick(m.tops, rng), pick(m.bottoms, rng), pick(m.shoes, rng)];
  if (m.accessories.length && rng() < 0.5) out.push(pick(m.accessories, rng));
  return out;
}

const core = (items: ClothingItem[]) => items.filter((i) => i.category !== 'accessories');

function sharedColour(items: ClothingItem[]): string | null {
  if (!items.length) return null;
  const first = items[0].colors;
  return first.find((c) => items.every((i) => i.colors.includes(c))) ?? null;
}

export function scoreOutfit(items: ClothingItem[], ctx: StylistContext = {}): { score: number; notes: string[] } {
  let score = 50;
  const notes: string[] = [];
  const loud = new Set(items.flatMap((i) => i.colors).filter((c) => !NEUTRALS.has(c)));

  if (loud.size === 0) { score += 15; notes.push('Clean neutral palette: effortless.'); }
  else if (loud.size === 1) { score += 20; notes.push(`One pop of ${[...loud][0]} keeps it intentional.`); }
  else if (loud.size === 2) { score += 5; }
  else { score -= 15; notes.push('Lots of competing colours. Consider toning one down.'); }

  const shared = sharedColour(core(items));
  if (shared) { score += 10; notes.push(`Tonal match in ${shared}.`); }

  if (ctx.occasion) {
    const hits = items.filter((i) => i.style_tags.includes(ctx.occasion as string)).length;
    if (hits) { score += hits * 8; notes.push(`${hits} piece${hits > 1 ? 's' : ''} tagged for ${ctx.occasion}.`); }
  }
  if (ctx.weather && ctx.weather.tempC < 12) {
    const cosy = items.filter((i) => i.style_tags.includes('cozy')).length;
    if (cosy) { score += cosy * 5; notes.push('Cosy layers for the cold.'); }
  }
  if (items.some((i) => i.times_worn === 0)) { score += 5; notes.push("Brings back a piece you haven't worn yet."); }

  return { score: Math.max(0, Math.min(100, score)), notes };
}

export function aiOutfit(items: ClothingItem[], ctx: StylistContext = {}, rng: Rng = Math.random): GeneratedOutfit {
  let best: GeneratedOutfit | null = null;
  for (let i = 0; i < 60; i++) {
    const candidate = randomOutfit(items, rng);
    const s = scoreOutfit(candidate, ctx);
    if (!best || s.score > best.score) best = { items: candidate, mode: 'ai', score: s.score, notes: s.notes };
  }
  return best as GeneratedOutfit;
}

interface ChaosRule {
  label: (rng: Rng) => string;
  test?: (outfit: ClothingItem[], all: ClothingItem[]) => boolean;
}

export const CHAOS_RULES: ChaosRule[] = [
  { label: () => 'Use three different colours.', test: (o) => new Set(o.flatMap((i) => i.colors)).size >= 3 },
  {
    label: () => 'Include an item you rarely wear.',
    test: (o, all) => {
      const rare = new Set([...all].sort((a, b) => a.times_worn - b.times_worn).slice(0, 3).map((i) => i.id));
      return o.some((i) => rare.has(i.id));
    },
  },
  { label: () => 'Create a monochrome outfit.', test: (o) => sharedColour(core(o)) !== null },
  { label: (rng) => `Style an outfit inspired by ${pick(CHARACTERS, rng)}.` },
  { label: () => 'Neutrals only, no loud colours.', test: (o) => o.flatMap((i) => i.colors).every((c) => NEUTRALS.has(c)) },
  {
    label: () => 'Exactly one statement colour, everything else neutral.',
    test: (o) => new Set(o.flatMap((i) => i.colors).filter((c) => !NEUTRALS.has(c))).size === 1,
  },
];

export function randomRuleLabel(rng: Rng = Math.random): string {
  return pick(CHAOS_RULES, rng).label(rng);
}

export function chaosOutfit(items: ClothingItem[], rng: Rng = Math.random): GeneratedOutfit {
  const rule = pick(CHAOS_RULES, rng);
  const label = rule.label(rng);
  for (let i = 0; i < 120; i++) {
    const o = randomOutfit(items, rng);
    if (!rule.test || rule.test(o, items)) {
      const s = scoreOutfit(o);
      return { items: o, mode: 'chaos', rule: label, score: s.score, notes: s.notes };
    }
  }
  const o = randomOutfit(items, rng);
  return {
    items: o, mode: 'chaos', rule: label, score: scoreOutfit(o).score,
    notes: ["Your closet couldn't fully satisfy this rule. Add more pieces for better chaos."],
  };
}

// ---- Provider abstraction: plug a real AI service in here later ----
export interface StylistProvider {
  suggest(items: ClothingItem[], ctx: StylistContext): Promise<GeneratedOutfit>;
}

export const ruleBasedStylist: StylistProvider = {
  suggest: async (items, ctx) => aiOutfit(items, ctx),
};

let current: StylistProvider = ruleBasedStylist;
export const setStylist = (p: StylistProvider) => { current = p; };
export const getStylist = () => current;
