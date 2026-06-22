import type { Meal } from "../types";
import { parseSteps } from "./normalize";

/**
 * TheMealDB provides no difficulty or prep-time fields, so we derive rough,
 * clearly-heuristic estimates from the recipe's complexity. These are labelled
 * as estimates in the UI — never presented as authoritative.
 */
export function estimateDifficulty(meal: Meal): "Easy" | "Medium" | "Hard" {
  const steps = parseSteps(meal.instructions).length;
  const score = meal.ingredients.length + steps;
  if (score <= 10) return "Easy";
  if (score <= 18) return "Medium";
  return "Hard";
}

export function estimateMinutes(meal: Meal): number {
  const steps = parseSteps(meal.instructions).length;
  // ~8 min per step + 3 min per ingredient, clamped to a sensible range.
  const raw = steps * 8 + meal.ingredients.length * 3;
  return Math.max(15, Math.min(180, Math.round(raw / 5) * 5));
}

export function formatMinutes(mins: number): string {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}min` : `${h}h`;
}
