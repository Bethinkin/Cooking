export type UnitSystem = "metric" | "us";

interface ParsedMeasure {
  quantity: number; // numeric leading amount (supports fractions / ranges midpoint)
  unit: string; // unit token as written, lowercased
  rest: string; // any trailing text after the unit
  raw: string;
}

const UNICODE_FRACTIONS: Record<string, number> = {
  "¼": 0.25,
  "½": 0.5,
  "¾": 0.75,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "⅛": 0.125,
};

/**
 * Parse a free-text measure like "1 1/2 cups", "300g", "2½ tbsp" into a numeric
 * quantity + unit. Returns null when there's no leading number (e.g. "to taste",
 * "Dash") so the caller can show the original string untouched.
 */
export function parseMeasure(raw: string): ParsedMeasure | null {
  const text = raw.trim();
  if (!text) return null;

  // Normalize unicode fractions to ascii so the regex below is simpler.
  let normalized = text;
  for (const [glyph, val] of Object.entries(UNICODE_FRACTIONS)) {
    normalized = normalized.replace(
      new RegExp(glyph, "g"),
      ` ${val === 0.25 ? "1/4" : val === 0.5 ? "1/2" : val === 0.75 ? "3/4" : ""}`,
    );
  }

  // Match: whole + fraction (1 1/2), a fraction (1/2), a range (1-2), or decimal.
  const m = normalized.match(
    /^\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?(?:\s*-\s*\d+(?:\.\d+)?)?)\s*(.*)$/,
  );
  if (!m) return null;

  const quantity = evalQuantity(m[1]);
  if (quantity === null) return null;

  const remainder = m[2].trim();
  const unitMatch = remainder.match(/^([a-zA-Z]+)\b\.?\s*(.*)$/);
  return {
    quantity,
    unit: unitMatch ? unitMatch[1].toLowerCase() : "",
    rest: unitMatch ? unitMatch[2].trim() : remainder,
    raw: text,
  };
}

function evalQuantity(token: string): number | null {
  const t = token.trim();
  if (t.includes("-")) {
    const [a, b] = t.split("-").map((x) => parseFloat(x));
    if (!isNaN(a) && !isNaN(b)) return (a + b) / 2;
  }
  // "1 1/2"
  const mixed = t.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  // "1/2"
  const frac = t.match(/^(\d+)\/(\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const n = parseFloat(t);
  return isNaN(n) ? null : n;
}

// Conversion factors keyed by the unit as written.
interface Conversion {
  to: string;
  factor: number;
  system: UnitSystem; // the system this unit belongs to
}

const CONVERSIONS: Record<string, Conversion> = {
  // weight
  g: { to: "oz", factor: 0.035274, system: "metric" },
  gram: { to: "oz", factor: 0.035274, system: "metric" },
  grams: { to: "oz", factor: 0.035274, system: "metric" },
  kg: { to: "lb", factor: 2.20462, system: "metric" },
  oz: { to: "g", factor: 28.3495, system: "us" },
  lb: { to: "g", factor: 453.592, system: "us" },
  lbs: { to: "g", factor: 453.592, system: "us" },
  // volume
  ml: { to: "fl oz", factor: 0.033814, system: "metric" },
  l: { to: "cups", factor: 4.22675, system: "metric" },
};

function roundNice(n: number): string {
  if (n >= 100) return String(Math.round(n));
  if (n >= 10) return (Math.round(n * 10) / 10).toString();
  return (Math.round(n * 100) / 100).toString();
}

/**
 * Best-effort: scale a measure by a servings multiplier and/or convert between
 * metric and US units. Anything we can't parse is returned verbatim so we never
 * show a wrong number.
 */
export function formatMeasure(
  raw: string,
  multiplier: number,
  system: UnitSystem,
): string {
  const parsed = parseMeasure(raw);
  if (!parsed) return raw;

  let qty = parsed.quantity * multiplier;
  let unit = parsed.unit;

  const conv = CONVERSIONS[unit];
  if (conv && conv.system !== system) {
    qty = qty * conv.factor;
    unit = conv.to;
  }

  const qtyStr = roundNice(qty);
  const unitStr = unit ? ` ${unit}` : "";
  const restStr = parsed.rest ? ` ${parsed.rest}` : "";
  // Re-attach unit directly for compact metric units (300g) vs spaced (2 cups).
  const compact = /^(g|kg|ml|l)$/.test(unit);
  return compact ? `${qtyStr}${unit}${restStr}` : `${qtyStr}${unitStr}${restStr}`.trim();
}
