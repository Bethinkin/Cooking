import { useCallback, useEffect, useState } from "react";
import type { DietId, DietProfile } from "../types";
import { loadProfile, saveProfile } from "../lib/storage";

/** Diet profile state, persisted to localStorage on every change. */
export function useProfile() {
  const [profile, setProfile] = useState<DietProfile>(() => loadProfile());

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  const toggleDiet = useCallback((id: DietId) => {
    setProfile((p) => ({
      ...p,
      diets: p.diets.includes(id)
        ? p.diets.filter((d) => d !== id)
        : [...p.diets, id],
    }));
  }, []);

  const addExclusion = useCallback((ingredient: string) => {
    const trimmed = ingredient.trim();
    if (!trimmed) return;
    setProfile((p) =>
      p.excludeIngredients.some(
        (e) => e.toLowerCase() === trimmed.toLowerCase(),
      )
        ? p
        : { ...p, excludeIngredients: [...p.excludeIngredients, trimmed] },
    );
  }, []);

  const removeExclusion = useCallback((ingredient: string) => {
    setProfile((p) => ({
      ...p,
      excludeIngredients: p.excludeIngredients.filter((e) => e !== ingredient),
    }));
  }, []);

  const reset = useCallback(() => {
    setProfile({ diets: [], excludeIngredients: [] });
  }, []);

  return { profile, setProfile, toggleDiet, addExclusion, removeExclusion, reset };
}
