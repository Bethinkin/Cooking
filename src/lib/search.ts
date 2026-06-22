import { filterByIngredient, lookupMeal, randomMeal } from "../api/mealdb";
import type { DietProfile, MealSummary, RankedMeal } from "../types";
import { passesDiet } from "./diet";
import { rankByPantry } from "./ingredients";

const MAX_LOOKUPS = 25;

/** Run async tasks with a small concurrency cap to be gentle on the API. */
async function pooled<T, R>(
  items: T[],
  limit: number,
  task: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await task(items[idx]);
    }
  });
  await Promise.all(workers);
  return results;
}

export interface SearchResult {
  recipes: RankedMeal[];
  /** How many recipes were hidden by the diet profile (for UI feedback). */
  excludedByDiet: number;
}

/**
 * Core "what can I make tonight" search:
 * 1. find candidate meals for each pantry ingredient (one API call each),
 * 2. union + pre-rank by how many ingredients overlap,
 * 3. fetch full details for the most promising candidates,
 * 4. drop anything that fails the diet profile,
 * 5. re-rank with full ingredient data.
 */
export async function findRecipes(
  pantry: string[],
  profile: DietProfile,
): Promise<SearchResult> {
  const items = pantry.map((p) => p.trim()).filter(Boolean);
  if (items.length === 0) return { recipes: [], excludedByDiet: 0 };

  // Step 1 + 2: gather candidates and count summary-level overlaps.
  const summarySets = await Promise.all(
    items.map((item) =>
      filterByIngredient(item).catch(() => [] as MealSummary[]),
    ),
  );

  const overlap = new Map<string, number>();
  for (const set of summarySets) {
    for (const meal of set) {
      overlap.set(meal.idMeal, (overlap.get(meal.idMeal) ?? 0) + 1);
    }
  }

  const candidateIds = [...overlap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_LOOKUPS)
    .map(([id]) => id);

  // Step 3: full detail lookups (concurrency-limited).
  const detailed = (
    await pooled(candidateIds, 6, (id) => lookupMeal(id).catch(() => null))
  ).filter((m): m is NonNullable<typeof m> => m !== null);

  // Step 4: diet filter.
  const allowed = detailed.filter((m) => passesDiet(m, profile));

  // Step 5: rank with full ingredient lists.
  return {
    recipes: rankByPantry(allowed, items),
    excludedByDiet: detailed.length - allowed.length,
  };
}

/** Suggestions when no pantry is set: random meals that fit the diet. */
export async function suggestRecipes(
  profile: DietProfile,
  count = 8,
): Promise<RankedMeal[]> {
  const seen = new Set<string>();
  const meals: RankedMeal[] = [];
  // Random endpoint returns one meal per call; over-fetch to allow for diet drops.
  for (let attempt = 0; attempt < count * 3 && meals.length < count; attempt++) {
    const meal = await randomMeal().catch(() => null);
    if (!meal || seen.has(meal.id)) continue;
    seen.add(meal.id);
    if (passesDiet(meal, profile)) {
      meals.push({ meal, matched: [], missing: [], matchCount: 0 });
    }
  }
  return meals;
}
