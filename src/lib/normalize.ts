import type { Meal, MealIngredient, RawMeal } from "../types";

/**
 * Convert TheMealDB's flat strIngredient1..20 / strMeasure1..20 fields into a
 * clean ingredient list, dropping empty slots.
 */
export function parseIngredients(raw: RawMeal): MealIngredient[] {
  const result: MealIngredient[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = (raw[`strIngredient${i}`] ?? "").trim();
    const measure = (raw[`strMeasure${i}`] ?? "").trim();
    if (name) {
      result.push({ name, measure });
    }
  }
  return result;
}

/** Normalize a raw TheMealDB meal into the app's `Meal` shape. */
export function normalizeMeal(raw: RawMeal): Meal {
  const tags = (raw.strTags ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  return {
    id: raw.idMeal,
    name: raw.strMeal,
    category: raw.strCategory ?? "",
    area: raw.strArea ?? "",
    instructions: raw.strInstructions ?? "",
    thumb: raw.strMealThumb ?? "",
    tags,
    youtube: raw.strYoutube ?? "",
    source: raw.strSource ?? "",
    ingredients: parseIngredients(raw),
  };
}

/**
 * Split TheMealDB's free-text instructions into discrete steps. It uses a mix of
 * numbered lines, double newlines, and sentence breaks, so we try the most
 * structured separator that yields multiple steps.
 */
export function parseSteps(instructions: string): string[] {
  const text = instructions.replace(/\r\n/g, "\n").trim();
  if (!text) return [];

  // 1) Explicit line breaks (most common in TheMealDB data).
  const byLine = text
    .split(/\n+/)
    .map((s) => s.replace(/^\s*(?:step\s*)?\d+[.)]\s*/i, "").trim())
    .filter(Boolean);
  if (byLine.length > 1) return byLine;

  // 2) Fall back to sentence-ish splitting for single-blob instructions.
  const bySentence = text
    .split(/(?<=[.!?])\s+(?=[A-Z])/)
    .map((s) => s.trim())
    .filter(Boolean);
  return bySentence.length ? bySentence : [text];
}
