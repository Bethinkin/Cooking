import type { RankedMeal } from "../types";
import { RecipeCard } from "./RecipeCard";

interface Props {
  recipes: RankedMeal[];
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
  showMatch: boolean;
}

export function RecipeGrid({ recipes, isFavorite, onToggleFavorite, showMatch }: Props) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((ranked) => (
        <RecipeCard
          key={ranked.meal.id}
          ranked={ranked}
          isFavorite={isFavorite(ranked.meal.id)}
          onToggleFavorite={onToggleFavorite}
          showMatch={showMatch}
        />
      ))}
    </div>
  );
}
