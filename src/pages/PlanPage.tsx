import { useCallback, useEffect, useRef, useState } from "react";
import { IngredientInput } from "../components/IngredientInput";
import { DietFilters } from "../components/DietFilters";
import { RecipeGrid } from "../components/RecipeGrid";
import { EmptyState } from "../components/EmptyState";
import { Loading } from "../components/Loading";
import { SearchIcon } from "../components/icons";
import { findRecipes, suggestRecipes, type SearchResult } from "../lib/search";
import type { RankedMeal } from "../types";
import type { useProfile } from "../hooks/useProfile";
import type { useFavorites } from "../hooks/useFavorites";

interface Props {
  pantry: string[];
  onAddIngredient: (name: string) => void;
  onRemoveIngredient: (name: string) => void;
  profile: ReturnType<typeof useProfile>;
  favorites: ReturnType<typeof useFavorites>;
}

type Status = "idle" | "loading" | "done" | "error";

export function PlanPage({
  pantry,
  onAddIngredient,
  onRemoveIngredient,
  profile,
  favorites,
}: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<SearchResult>({ recipes: [], excludedByDiet: 0 });
  const [suggestions, setSuggestions] = useState<RankedMeal[]>([]);
  const [error, setError] = useState<string>("");
  const reqId = useRef(0);

  const runSearch = useCallback(async () => {
    if (pantry.length === 0) return;
    const id = ++reqId.current;
    setStatus("loading");
    setError("");
    try {
      const res = await findRecipes(pantry, profile.profile);
      if (id === reqId.current) {
        setResult(res);
        setStatus("done");
      }
    } catch (e) {
      if (id === reqId.current) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
        setStatus("error");
      }
    }
  }, [pantry, profile.profile]);

  // Load a few diet-compatible suggestions when there's no pantry yet.
  useEffect(() => {
    if (pantry.length > 0) return;
    let active = true;
    suggestRecipes(profile.profile, 6)
      .then((s) => active && setSuggestions(s))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [pantry.length, profile.profile]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card flex flex-col justify-between gap-5 p-5">
          <IngredientInput
            items={pantry}
            onAdd={onAddIngredient}
            onRemove={onRemoveIngredient}
          />
          <button
            type="button"
            onClick={runSearch}
            disabled={pantry.length === 0 || status === "loading"}
            className="btn-primary self-start"
          >
            <SearchIcon width={18} height={18} />
            {status === "loading" ? "Searching…" : "Find dinner ideas"}
          </button>
        </div>

        <DietFilters
          profile={profile.profile}
          onToggleDiet={profile.toggleDiet}
          onAddExclusion={profile.addExclusion}
          onRemoveExclusion={profile.removeExclusion}
        />
      </div>

      {/* Results / suggestions area */}
      {status === "loading" && <Loading />}

      {status === "error" && (
        <EmptyState title="Couldn't reach the recipe service">
          {error}. Check your connection and try again.
        </EmptyState>
      )}

      {status === "done" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              {result.recipes.length} recipe
              {result.recipes.length === 1 ? "" : "s"} you can make
            </h2>
            {result.excludedByDiet > 0 && (
              <p className="text-sm text-slate-500">
                {result.excludedByDiet} hidden by your diet filters
              </p>
            )}
          </div>

          {result.recipes.length === 0 ? (
            <EmptyState title="No matches with those filters">
              Try adding more ingredients, or loosening a diet restriction.
            </EmptyState>
          ) : (
            <RecipeGrid
              recipes={result.recipes}
              isFavorite={favorites.isFavorite}
              onToggleFavorite={favorites.toggle}
              showMatch
            />
          )}
        </section>
      )}

      {status === "idle" && (
        <section className="space-y-4">
          {suggestions.length > 0 ? (
            <>
              <h2 className="text-lg font-bold text-slate-900">
                Tonight&apos;s inspiration
              </h2>
              <RecipeGrid
                recipes={suggestions}
                isFavorite={favorites.isFavorite}
                onToggleFavorite={favorites.toggle}
                showMatch={false}
              />
            </>
          ) : (
            <EmptyState title="Tell me what you've got">
              Add the ingredients in your kitchen above and I&apos;ll find dinners
              that fit your diet — ranked by how much you already have.
            </EmptyState>
          )}
        </section>
      )}
    </div>
  );
}
