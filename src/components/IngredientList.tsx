import { ingredientImage } from "../api/mealdb";
import { formatMeasure, type UnitSystem } from "../lib/measures";
import { keywordMatches } from "../lib/diet";
import type { MealIngredient } from "../types";
import { CheckIcon } from "./icons";

interface Props {
  ingredients: MealIngredient[];
  multiplier: number;
  system: UnitSystem;
  pantry: string[];
}

function userHas(ingredient: string, pantry: string[]): boolean {
  return pantry.some((p) => {
    const a = ingredient.toLowerCase();
    const b = p.toLowerCase();
    return a.includes(b) || b.includes(a) || keywordMatches(ingredient, p);
  });
}

export function IngredientList({ ingredients, multiplier, system, pantry }: Props) {
  return (
    <ul className="divide-y divide-slate-100">
      {ingredients.map((ing, idx) => {
        const have = userHas(ing.name, pantry);
        return (
          <li key={`${ing.name}-${idx}`} className="flex items-center gap-3 py-3">
            <img
              src={ingredientImage(ing.name)}
              alt=""
              className="h-9 w-9 flex-shrink-0 rounded-lg bg-slate-50 object-cover p-0.5"
              onError={(e) => (e.currentTarget.style.visibility = "hidden")}
            />
            <span className="flex-1 text-sm font-medium text-slate-700">
              {ing.name}
              {have && (
                <span className="ml-2 inline-flex items-center gap-0.5 rounded-full bg-sage-100 px-1.5 py-0.5 text-[11px] font-semibold text-sage-700">
                  <CheckIcon width={11} height={11} /> have it
                </span>
              )}
            </span>
            <span className="text-sm font-bold text-slate-900">
              {ing.measure ? formatMeasure(ing.measure, multiplier, system) : "—"}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
