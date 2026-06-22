import { describe, it, expect } from "vitest";
import { parseMeasure, formatMeasure } from "./measures";

describe("parseMeasure", () => {
  it("parses compact metric weights", () => {
    expect(parseMeasure("300g")).toMatchObject({ quantity: 300, unit: "g" });
  });

  it("parses mixed fractions", () => {
    expect(parseMeasure("1 1/2 cups")?.quantity).toBeCloseTo(1.5);
  });

  it("parses unicode fractions", () => {
    expect(parseMeasure("2½ tbsp")?.quantity).toBeCloseTo(2.5);
  });

  it("returns null for non-numeric measures", () => {
    expect(parseMeasure("to taste")).toBeNull();
    expect(parseMeasure("Dash")).toBeNull();
  });
});

describe("formatMeasure scaling", () => {
  it("doubles a quantity", () => {
    expect(formatMeasure("300g", 2, "metric")).toBe("600g");
  });

  it("halves cups", () => {
    expect(formatMeasure("2 cups", 0.5, "us")).toBe("1 cups");
  });

  it("leaves un-parseable measures untouched", () => {
    expect(formatMeasure("to taste", 3, "metric")).toBe("to taste");
  });
});

describe("formatMeasure unit conversion", () => {
  it("converts grams to ounces for US", () => {
    const out = formatMeasure("100g", 1, "us");
    expect(out).toMatch(/oz/);
  });

  it("keeps metric when system is metric", () => {
    expect(formatMeasure("100g", 1, "metric")).toBe("100g");
  });
});
