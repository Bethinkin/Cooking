import type { DietProfile } from "../types";
import { EMPTY_PROFILE } from "./diet";

const PROFILE_KEY = "wfd.dietProfile";
const FAVORITES_KEY = "wfd.favorites";
const PANTRY_KEY = "wfd.pantry";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota / private-mode errors — preferences are best-effort.
  }
}

export function loadProfile(): DietProfile {
  const stored = read<Partial<DietProfile>>(PROFILE_KEY, {});
  return {
    diets: stored.diets ?? EMPTY_PROFILE.diets,
    excludeIngredients: stored.excludeIngredients ?? EMPTY_PROFILE.excludeIngredients,
  };
}

export function saveProfile(profile: DietProfile): void {
  write(PROFILE_KEY, profile);
}

export function loadFavorites(): string[] {
  return read<string[]>(FAVORITES_KEY, []);
}

export function saveFavorites(ids: string[]): void {
  write(FAVORITES_KEY, ids);
}

export function loadPantry(): string[] {
  return read<string[]>(PANTRY_KEY, []);
}

export function savePantry(items: string[]): void {
  write(PANTRY_KEY, items);
}
