// Raw shape returned by TheMealDB `lookup` / `search` endpoints.
// Ingredients and measures come back as 20 numbered string fields.
export interface RawMeal {
  idMeal: string;
  strMeal: string;
  strCategory: string | null;
  strArea: string | null;
  strInstructions: string | null;
  strMealThumb: string | null;
  strTags: string | null;
  strYoutube: string | null;
  strSource: string | null;
  [key: string]: string | null; // strIngredient1..20, strMeasure1..20
}

// Lightweight result from the `filter` endpoints (no full detail).
export interface MealSummary {
  idMeal: string;
  strMeal: string;
  strMealThumb: string | null;
}

// A single parsed ingredient line on a meal.
export interface MealIngredient {
  name: string;
  measure: string;
}

// Normalized meal we use throughout the UI.
export interface Meal {
  id: string;
  name: string;
  category: string;
  area: string;
  instructions: string;
  thumb: string;
  tags: string[];
  youtube: string;
  source: string;
  ingredients: MealIngredient[];
}

// A meal ranked against the user's available ingredients.
export interface RankedMeal {
  meal: Meal;
  matched: string[]; // user's ingredients this recipe uses
  missing: string[]; // recipe ingredients the user did not list
  matchCount: number;
}

export type DietId =
  | "vegetarian"
  | "vegan"
  | "pescatarian"
  | "no-beef"
  | "no-pork"
  | "no-shellfish"
  | "dairy-free"
  | "gluten-free"
  | "nut-free";

// The user's saved dietary preferences (persisted to localStorage).
export interface DietProfile {
  diets: DietId[];
  excludeIngredients: string[]; // custom free-text exclusions
}

export interface IngredientOption {
  name: string;
  description: string | null;
}
