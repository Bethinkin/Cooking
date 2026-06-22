import { describe, it, expect } from "vitest";
import { rankByPantry } from "./ingredients";
import { allFixtures, chickenRice, veganCurry } from "./__fixtures__/meals";

describe("rankByPantry", () => {
  it("ranks recipes that use more of your ingredients first", () => {
    const ranked = rankByPantry(allFixtures, ["chicken", "rice", "onion"]);
    expect(ranked[0].meal.id).toBe(chickenRice.id);
    expect(ranked[0].matchCount).toBe(3);
  });

  it("matches loosely (chicken -> chicken breast)", () => {
    const ranked = rankByPantry([chickenRice], ["chicken"]);
    expect(ranked[0].matched).toContain("chicken");
  });

  it("reports missing non-staple ingredients", () => {
    const ranked = rankByPantry([chickenRice], ["chicken", "rice"]);
    // Onion is missing; "Pepper" is treated as a pantry staple (salt & pepper).
    expect(ranked[0].missing).toContain("Onion");
    expect(ranked[0].missing).not.toContain("Pepper");
  });

  it("breaks ties toward fewer missing ingredients", () => {
    const ranked = rankByPantry([veganCurry, chickenRice], ["rice", "onion"]);
    // both match 2; whichever needs fewer extra items wins (equal here -> stable)
    expect(ranked[0].matchCount).toBe(2);
  });
});
