import { useState } from "react";
import { DIET_LIST } from "../data/dietRules";
import type { DietProfile, DietId } from "../types";
import { CheckIcon, SlidersIcon, XIcon } from "./icons";

interface Props {
  profile: DietProfile;
  onToggleDiet: (id: DietId) => void;
  onAddExclusion: (name: string) => void;
  onRemoveExclusion: (name: string) => void;
}

export function DietFilters({
  profile,
  onToggleDiet,
  onAddExclusion,
  onRemoveExclusion,
}: Props) {
  const [custom, setCustom] = useState("");

  const activeCount = profile.diets.length + profile.excludeIngredients.length;

  return (
    <section className="card p-5">
      <div className="mb-1 flex items-center gap-2">
        <SlidersIcon width={18} height={18} className="text-sage-600" />
        <h2 className="text-base font-bold text-slate-900">Diet & restrictions</h2>
        {activeCount > 0 && (
          <span className="ml-auto rounded-full bg-sage-600 px-2 py-0.5 text-xs font-semibold text-white">
            {activeCount} active
          </span>
        )}
      </div>
      <p className="mb-4 text-sm text-slate-500">
        Saved to this browser and applied to every search.
      </p>

      <div className="flex flex-wrap gap-2">
        {DIET_LIST.map((rule) => {
          const on = profile.diets.includes(rule.id);
          return (
            <button
              key={rule.id}
              type="button"
              title={rule.description}
              onClick={() => onToggleDiet(rule.id)}
              className={
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition " +
                (on
                  ? "border-sage-600 bg-sage-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-sage-600 hover:text-sage-700")
              }
            >
              {on && <CheckIcon width={14} height={14} />}
              {rule.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Exclude a specific ingredient
        </label>
        <div className="flex gap-2">
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onAddExclusion(custom);
                setCustom("");
              }
            }}
            placeholder="e.g. cilantro, mushrooms"
            className="flex-1 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-sage-600"
          />
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              onAddExclusion(custom);
              setCustom("");
            }}
          >
            Add
          </button>
        </div>

        {profile.excludeIngredients.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {profile.excludeIngredients.map((ing) => (
              <span
                key={ing}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-sm font-medium text-rose-600"
              >
                No {ing}
                <button
                  type="button"
                  onClick={() => onRemoveExclusion(ing)}
                  aria-label={`Remove ${ing}`}
                  className="text-rose-400 hover:text-rose-600"
                >
                  <XIcon width={14} height={14} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
