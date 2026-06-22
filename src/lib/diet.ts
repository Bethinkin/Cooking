import { DIET_RULES } from "../data/dietRules";
import type { DietProfile, Meal } from "../types";

/**
 * Match a keyword against text on a word-aware basis so "ham" doesn't trip on
 * "graham" and "egg" doesn't trip on "eggplant". Multi-word keywords (e.g.
 * "pine nut", "soy sauce") are matched as substrings since they're specific.
 */
export function keywordMatches(text: string, keyword: string): boolean {
  const haystack = text.toLowerCase();
  const needle = keyword.toLowerCase();
  if (needle.includes(" ")) {
    return haystack.includes(needle);
  }
  // Word boundary plus a small set of plural/inflection suffixes so "clam"
  // matches "clams" and "anchov" matches "anchovy/anchovies", without "egg"
  // bleeding into "eggplant".
  const re = new RegExp(`\\b${escapeRegExp(needle)}(?:s|es|ies|y)?\\b`, "i");
  return re.test(haystack);
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Plant-based products that contain a dairy word ("milk"/"cream"/"butter") but
// are not actually dairy. Excluded only from dairy-term matches — nut-free still
// correctly catches "almond milk" via the "almond" keyword.
const DAIRY_TERMS = new Set(["milk", "cream", "butter"]);
const PLANT_DAIRY = [
  "coconut milk",
  "coconut cream",
  "coconut butter",
  "almond milk",
  "soy milk",
  "oat milk",
  "rice milk",
  "cashew milk",
  "cashew butter",
  "peanut butter",
  "almond butter",
  "cocoa butter",
  "cacao butter",
];

function isPlantDairyException(name: string, keyword: string): boolean {
  if (!DAIRY_TERMS.has(keyword.toLowerCase())) return false;
  const n = name.toLowerCase();
  return PLANT_DAIRY.some((p) => n.includes(p));
}

/** Resolve a profile into the full set of excluded keywords + categories. */
export function resolveExclusions(profile: DietProfile): {
  keywords: string[];
  categories: string[];
} {
  const keywords = new Set<string>();
  const categories = new Set<string>();

  for (const id of profile.diets) {
    const rule = DIET_RULES[id];
    if (!rule) continue;
    rule.excludeKeywords.forEach((k) => keywords.add(k));
    rule.excludeCategories.forEach((c) => categories.add(c));
  }
  for (const custom of profile.excludeIngredients) {
    const trimmed = custom.trim();
    if (trimmed) keywords.add(trimmed);
  }

  return { keywords: [...keywords], categories: [...categories] };
}

export interface DietVerdict {
  ok: boolean;
  /** Which excluded ingredient/category caused a rejection, for UI feedback. */
  reason?: string;
}

/** Evaluate one meal against a diet profile, with a human-readable reason. */
export function checkDiet(meal: Meal, profile: DietProfile): DietVerdict {
  const { keywords, categories } = resolveExclusions(profile);

  if (meal.category && categories.includes(meal.category)) {
    return { ok: false, reason: `${meal.category} dish` };
  }

  for (const ing of meal.ingredients) {
    for (const kw of keywords) {
      if (keywordMatches(ing.name, kw) && !isPlantDairyException(ing.name, kw)) {
        return { ok: false, reason: `contains ${ing.name}` };
      }
    }
  }

  return { ok: true };
}

/** Convenience boolean wrapper around `checkDiet`. */
export function passesDiet(meal: Meal, profile: DietProfile): boolean {
  return checkDiet(meal, profile).ok;
}

/** Filter a list of meals down to those that satisfy the profile. */
export function filterByDiet(meals: Meal[], profile: DietProfile): Meal[] {
  return meals.filter((m) => passesDiet(m, profile));
}

export const EMPTY_PROFILE: DietProfile = {
  diets: [],
  excludeIngredients: [],
};
