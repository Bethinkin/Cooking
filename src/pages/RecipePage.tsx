import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { lookupMeal } from "../api/mealdb";
import type { Meal } from "../types";
import type { UnitSystem } from "../lib/measures";
import { estimateDifficulty, estimateMinutes, formatMinutes } from "../lib/heuristics";
import { ServingsControl } from "../components/ServingsControl";
import { IngredientList } from "../components/IngredientList";
import { Directions } from "../components/Directions";
import { Spinner } from "../components/Loading";
import { EmptyState } from "../components/EmptyState";
import { BackIcon, ChefIcon, ClockIcon, HeartIcon, ShareIcon } from "../components/icons";
import type { useFavorites } from "../hooks/useFavorites";

interface Props {
  pantry: string[];
  favorites: ReturnType<typeof useFavorites>;
}

export function RecipePage({ pantry, favorites }: Props) {
  const { id } = useParams<{ id: string }>();
  const [meal, setMeal] = useState<Meal | null>(null);
  const [status, setStatus] = useState<"loading" | "done" | "error">("loading");
  const [servings, setServings] = useState(1);
  const [system, setSystem] = useState<UnitSystem>("metric");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setStatus("loading");
    lookupMeal(id)
      .then((m) => {
        if (!active) return;
        setMeal(m);
        setStatus(m ? "done" : "error");
      })
      .catch(() => active && setStatus("error"));
    return () => {
      active = false;
    };
  }, [id]);

  if (status === "loading") return <Spinner />;
  if (status === "error" || !meal) {
    return (
      <EmptyState title="Recipe not found">
        <Link to="/" className="text-sage-700 underline">
          Back to search
        </Link>
      </EmptyState>
    );
  }

  const fav = favorites.isFavorite(meal.id);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: meal!.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }
    } catch {
      // user cancelled share — ignore
    }
  }

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800">
        <BackIcon width={16} height={16} /> Back to dinner ideas
      </Link>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-xl2 bg-slate-200 shadow-card">
        {meal.thumb && (
          <img src={meal.thumb} alt={meal.name} className="h-72 w-full object-cover sm:h-96" />
        )}
        <div className="absolute right-4 top-4 flex gap-2">
          <button
            type="button"
            onClick={share}
            aria-label="Share"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-slate-700 shadow hover:bg-white"
          >
            <ShareIcon width={18} height={18} />
          </button>
          <button
            type="button"
            onClick={() => favorites.toggle(meal.id)}
            aria-label={fav ? "Remove favorite" : "Save favorite"}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-rose-500 shadow hover:bg-white"
          >
            <HeartIcon width={18} height={18} filled={fav} />
          </button>
        </div>
        {copied && (
          <span className="absolute right-4 top-16 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white">
            Link copied!
          </span>
        )}

        <div className="absolute bottom-4 left-4 right-4 rounded-xl2 bg-white/95 p-5 shadow-soft backdrop-blur sm:max-w-lg">
          <div className="mb-1 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>{meal.area || "World"}</span>
            <span>•</span>
            <span>{meal.category}</span>
            {meal.tags.slice(0, 2).map((t) => (
              <span key={t} className="rounded-full bg-sage-100 px-2 py-0.5 text-sage-700">
                {t}
              </span>
            ))}
          </div>
          <h1 className="text-2xl font-bold leading-tight text-slate-900">{meal.name}</h1>
          <div className="mt-3 flex flex-wrap gap-3">
            <Stat icon={<ChefIcon width={16} height={16} />} label="Level" value={estimateDifficulty(meal)} />
            <Stat
              icon={<ClockIcon width={16} height={16} />}
              label="Prep time (est.)"
              value={`~${formatMinutes(estimateMinutes(meal))}`}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* Ingredients panel */}
        <section className="card h-fit p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Ingredients</h2>
          </div>
          <div className="mb-4">
            <ServingsControl
              servings={servings}
              onServings={setServings}
              system={system}
              onSystem={setSystem}
            />
          </div>
          <IngredientList
            ingredients={meal.ingredients}
            multiplier={servings}
            system={system}
            pantry={pantry}
          />
          <p className="mt-3 text-xs text-slate-400">
            Quantities scaled from a single serving; conversions are best-effort.
          </p>
        </section>

        {/* Directions */}
        <section className="card p-6">
          <h2 className="mb-5 text-lg font-bold text-slate-900">Directions</h2>
          <Directions instructions={meal.instructions} />

          {meal.youtube && (
            <a
              href={meal.youtube}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost mt-6"
            >
              ▶ Watch on YouTube
            </a>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
      <span className="text-sage-600">{icon}</span>
      <div className="leading-tight">
        <p className="text-[11px] text-slate-400">{label}</p>
        <p className="text-sm font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  );
}
