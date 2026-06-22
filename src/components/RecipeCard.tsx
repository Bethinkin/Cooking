import { Link } from "react-router-dom";
import type { RankedMeal } from "../types";
import { estimateDifficulty, estimateMinutes, formatMinutes } from "../lib/heuristics";
import { ClockIcon, HeartIcon } from "./icons";

interface Props {
  ranked: RankedMeal;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  showMatch: boolean;
}

export function RecipeCard({ ranked, isFavorite, onToggleFavorite, showMatch }: Props) {
  const { meal, matchCount, missing } = ranked;
  return (
    <article className="group card overflow-hidden transition hover:shadow-soft">
      <Link to={`/recipe/${meal.id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          {meal.thumb && (
            <img
              src={meal.thumb}
              alt={meal.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          )}
          {showMatch && matchCount > 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-sage-600 px-2.5 py-1 text-xs font-semibold text-white shadow">
              Uses {matchCount} of yours
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleFavorite(meal.id);
            }}
            aria-label={isFavorite ? "Remove favorite" : "Save favorite"}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-rose-500 shadow transition hover:bg-white"
          >
            <HeartIcon width={18} height={18} filled={isFavorite} />
          </button>
        </div>
      </Link>

      <div className="p-4">
        <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-500">
          <span>{meal.area || "World"}</span>
          <span>•</span>
          <span>{meal.category}</span>
        </div>
        <Link to={`/recipe/${meal.id}`}>
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-900 group-hover:text-sage-700">
            {meal.name}
          </h3>
        </Link>

        <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <ClockIcon width={14} height={14} />
            ~{formatMinutes(estimateMinutes(meal))}
          </span>
          <span>•</span>
          <span>{estimateDifficulty(meal)}</span>
        </div>

        {showMatch && missing.length > 0 && (
          <p className="mt-2 line-clamp-1 text-xs text-slate-400">
            You&apos;ll also need: {missing.slice(0, 3).join(", ")}
            {missing.length > 3 ? `, +${missing.length - 3} more` : ""}
          </p>
        )}
      </div>
    </article>
  );
}
