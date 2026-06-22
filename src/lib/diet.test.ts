import { describe, it, expect } from "vitest";
import { checkDiet, filterByDiet, keywordMatches, passesDiet } from "./diet";
import {
  allFixtures,
  beefStew,
  chickenRice,
  salmonSalad,
  veggiePasta,
  veganCurry,
} from "./__fixtures__/meals";
import type { DietProfile } from "../types";

describe("keywordMatches", () => {
  it("is word-aware so 'ham' does not match 'graham'", () => {
    expect(keywordMatches("Graham Crackers", "ham")).toBe(false);
    expect(keywordMatches("Smoked Ham", "ham")).toBe(true);
  });

  it("allows plural / suffix forms", () => {
    expect(keywordMatches("Clams", "clam")).toBe(true);
    expect(keywordMatches("Eggplant", "egg")).toBe(false);
    expect(keywordMatches("Egg", "egg")).toBe(true);
  });

  it("matches multi-word keywords as substrings", () => {
    expect(keywordMatches("Light Soy Sauce", "soy sauce")).toBe(true);
  });
});

describe("the headline case: no beef, keep chicken and fish", () => {
  const profile: DietProfile = { diets: ["no-beef"], excludeIngredients: [] };

  it("rejects the beef dish", () => {
    const verdict = checkDiet(beefStew, profile);
    expect(verdict.ok).toBe(false);
    expect(verdict.reason).toMatch(/beef|Beef/i);
  });

  it("keeps chicken and fish dishes", () => {
    expect(passesDiet(chickenRice, profile)).toBe(true);
    expect(passesDiet(salmonSalad, profile)).toBe(true);
  });

  it("filters a mixed list correctly", () => {
    const result = filterByDiet(allFixtures, profile).map((m) => m.id);
    expect(result).not.toContain(beefStew.id);
    expect(result).toContain(chickenRice.id);
    expect(result).toContain(salmonSalad.id);
  });
});

describe("vegetarian / vegan / pescatarian", () => {
  it("vegetarian removes meat and fish but keeps veggie pasta", () => {
    const p: DietProfile = { diets: ["vegetarian"], excludeIngredients: [] };
    expect(passesDiet(beefStew, p)).toBe(false);
    expect(passesDiet(chickenRice, p)).toBe(false);
    expect(passesDiet(salmonSalad, p)).toBe(false);
    expect(passesDiet(veggiePasta, p)).toBe(true);
  });

  it("pescatarian keeps fish, drops other meat", () => {
    const p: DietProfile = { diets: ["pescatarian"], excludeIngredients: [] };
    expect(passesDiet(salmonSalad, p)).toBe(true);
    expect(passesDiet(chickenRice, p)).toBe(false);
    expect(passesDiet(beefStew, p)).toBe(false);
  });

  it("vegan drops dairy-containing vegetarian dishes", () => {
    const p: DietProfile = { diets: ["vegan"], excludeIngredients: [] };
    // veggiePasta has Parmesan -> not vegan
    expect(passesDiet(veggiePasta, p)).toBe(false);
    expect(passesDiet(veganCurry, p)).toBe(true);
  });
});

describe("custom exclusions and stacking", () => {
  it("honors a free-text excluded ingredient", () => {
    const p: DietProfile = { diets: [], excludeIngredients: ["coconut milk"] };
    expect(passesDiet(veganCurry, p)).toBe(false);
    expect(passesDiet(chickenRice, p)).toBe(true);
  });

  it("stacks multiple diets", () => {
    const p: DietProfile = {
      diets: ["no-beef", "no-shellfish"],
      excludeIngredients: [],
    };
    expect(passesDiet(beefStew, p)).toBe(false);
    expect(passesDiet(chickenRice, p)).toBe(true);
  });

  it("gluten-free drops pasta dishes", () => {
    const p: DietProfile = { diets: ["gluten-free"], excludeIngredients: [] };
    expect(passesDiet(veggiePasta, p)).toBe(false);
  });

  it("dairy-free drops parmesan dishes", () => {
    const p: DietProfile = { diets: ["dairy-free"], excludeIngredients: [] };
    expect(passesDiet(veggiePasta, p)).toBe(false);
    expect(passesDiet(veganCurry, p)).toBe(true);
  });
});
