import type { Meal, RankedMeal } from "../types";
import { keywordMatches } from "./diet";

/**
 * Does a recipe ingredient line satisfy one of the user's pantry items?
 * We match loosely so "chicken" covers "chicken breast" and vice-versa.
 */
function lineMatchesPantryItem(recipeIngredient: string, pantryItem: string): boolean {
  const a = recipeIngredient.toLowerCase();
  const b = pantryItem.toLowerCase();
  return a.includes(b) || b.includes(a) || keywordMatches(recipeIngredient, pantryItem);
}

/**
 * Rank meals by how many of the user's available ingredients each recipe uses.
 * Ties break toward recipes that need fewer additional ingredients (less
 * shopping). Staples are ignored when counting what's "missing".
 */
const STAPLES = [
  "salt",
  "pepper",
  "water",
  "oil",
  "olive oil",
  "sugar",
  "butter",
  "flour",
];

function isStaple(name: string): boolean {
  return STAPLES.some((s) => keywordMatches(name, s));
}

export function rankByPantry(meals: Meal[], pantry: string[]): RankedMeal[] {
  const items = pantry.map((p) => p.trim()).filter(Boolean);

  const ranked: RankedMeal[] = meals.map((meal) => {
    const matched: string[] = [];
    const missing: string[] = [];

    for (const ing of meal.ingredients) {
      const hit = items.find((item) => lineMatchesPantryItem(ing.name, item));
      if (hit) {
        if (!matched.includes(hit)) matched.push(hit);
      } else if (!isStaple(ing.name)) {
        missing.push(ing.name);
      }
    }

    return { meal, matched, missing, matchCount: matched.length };
  });

  return ranked.sort((a, b) => {
    if (b.matchCount !== a.matchCount) return b.matchCount - a.matchCount;
    return a.missing.length - b.missing.length;
  });
}
