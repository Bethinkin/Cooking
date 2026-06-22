import type { IngredientOption, MealSummary, RawMeal } from "../types";
import { normalizeMeal } from "../lib/normalize";

const KEY = import.meta.env.VITE_MEALDB_KEY || "1";
const BASE = `https://www.themealdb.com/api/json/v1/${KEY}`;

// Ingredient image CDN. Sizes: "", "-Small", "-Medium", "-Large".
export function ingredientImage(
  name: string,
  size: "Small" | "Medium" | "" = "Small",
): string {
  const suffix = size ? `-${size}` : "";
  return `https://www.themealdb.com/images/ingredients/${encodeURIComponent(
    name.trim(),
  )}${suffix}.png`;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}/${path}`);
  if (!res.ok) {
    throw new Error(`TheMealDB request failed (${res.status}): ${path}`);
  }
  return (await res.json()) as T;
}

/** Full ingredient catalog — used to power autocomplete. */
export async function listIngredients(): Promise<IngredientOption[]> {
  const data = await getJson<{
    meals: { strIngredient: string; strDescription: string | null }[] | null;
  }>("list.php?i=list");
  return (data.meals ?? [])
    .filter((i) => i.strIngredient?.trim())
    .map((i) => ({
      name: i.strIngredient.trim(),
      description: i.strDescription,
    }));
}

/** All category names (Beef, Chicken, Seafood, Vegetarian, ...). */
export async function listCategories(): Promise<string[]> {
  const data = await getJson<{ meals: { strCategory: string }[] | null }>(
    "list.php?c=list",
  );
  return (data.meals ?? []).map((m) => m.strCategory);
}

/** All area / cuisine names. */
export async function listAreas(): Promise<string[]> {
  const data = await getJson<{ meals: { strArea: string }[] | null }>(
    "list.php?a=list",
  );
  return (data.meals ?? []).map((m) => m.strArea);
}

function toSummaries(meals: MealSummary[] | null): MealSummary[] {
  return meals ?? [];
}

/** Meals that contain a single main ingredient (summary only). */
export async function filterByIngredient(
  ingredient: string,
): Promise<MealSummary[]> {
  const data = await getJson<{ meals: MealSummary[] | null }>(
    `filter.php?i=${encodeURIComponent(ingredient)}`,
  );
  return toSummaries(data.meals);
}

export async function filterByCategory(
  category: string,
): Promise<MealSummary[]> {
  const data = await getJson<{ meals: MealSummary[] | null }>(
    `filter.php?c=${encodeURIComponent(category)}`,
  );
  return toSummaries(data.meals);
}

export async function filterByArea(area: string): Promise<MealSummary[]> {
  const data = await getJson<{ meals: MealSummary[] | null }>(
    `filter.php?a=${encodeURIComponent(area)}`,
  );
  return toSummaries(data.meals);
}

/** Full detail for one meal by id. Returns null if not found. */
export async function lookupMeal(id: string) {
  const data = await getJson<{ meals: RawMeal[] | null }>(
    `lookup.php?i=${encodeURIComponent(id)}`,
  );
  const raw = data.meals?.[0];
  return raw ? normalizeMeal(raw) : null;
}

/** A single random meal (full detail). */
export async function randomMeal() {
  const data = await getJson<{ meals: RawMeal[] | null }>("random.php");
  const raw = data.meals?.[0];
  return raw ? normalizeMeal(raw) : null;
}

/** Search meals by name (full detail). */
export async function searchByName(name: string) {
  const data = await getJson<{ meals: RawMeal[] | null }>(
    `search.php?s=${encodeURIComponent(name)}`,
  );
  return (data.meals ?? []).map(normalizeMeal);
}
