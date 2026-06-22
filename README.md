# What's for Dinner 🍽️

Tell it what's in your kitchen and it finds dinner ideas that fit your diet —
ranked by how much of the recipe you already have. Built around the free
[TheMealDB](https://www.themealdb.com) API, with **customizable diet
restrictions as the core feature**.

> Example: set **"No beef"** in your profile and search with `chicken, rice,
> onion` — you'll get chicken and fish dishes ranked by ingredient overlap, with
> beef recipes filtered out automatically.

## Features

- **Cook with what you have** — add the ingredients in your pantry (with
  autocomplete + icons) and get recipes ranked by how many you already have,
  plus a short "you'll also need…" list.
- **Diet restrictions first** — one-tap presets (No beef, No pork, No shellfish,
  Vegetarian, Vegan, Pescatarian, Dairy-free, Gluten-free, Nut-free) **plus**
  free-text "exclude this ingredient." Saved to your browser and applied to every
  search.
- **Recipe detail page** — hero image, ingredient list with icons, a
  servings stepper and a Metric/US toggle, step-by-step directions, and a
  YouTube link when available.
- **Favorites** — save recipes with the heart button; persists locally.
- No account, no backend, no API key signup required.

## How the diet filtering works

TheMealDB has **no native diet filter**, so the value-add here is a client-side
filtering layer (see [`src/lib/diet.ts`](src/lib/diet.ts) and
[`src/data/dietRules.ts`](src/data/dietRules.ts)):

- Each preset expands to a set of excluded **ingredient keywords** and excluded
  **TheMealDB categories**.
- A recipe passes only if none of its ingredients match an excluded keyword
  (word-aware, so `egg` ≠ `eggplant` and `ham` ≠ `graham`) and its category
  isn't excluded.
- Plant-based products (`coconut milk`, `almond milk`, …) are correctly treated
  as non-dairy.

This logic is **pure and unit-tested**, including the headline
"no beef, keep chicken & fish" case — see [`src/lib/diet.test.ts`](src/lib/diet.test.ts).

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run build      # type-check + production build
npm test           # run the unit tests (offline)
npm run lint
```

### Configuration

Copy `.env.example` to `.env` if you want to use a paid TheMealDB key for higher
rate limits. The default public test key (`1`) works without signup.

```
VITE_MEALDB_KEY=1
```

## A note on TheMealDB's data

TheMealDB is free and signup-free, which is great, but its data is limited. To be
honest rather than fake convincing-looking numbers, this app:

- **Estimates** prep time and difficulty from recipe complexity (clearly labelled
  "est." in the UI) — TheMealDB provides neither.
- Does **best-effort** servings scaling and Metric/US conversion. Measures are
  free-text (`"300g"`, `"1 cup"`), so quantities with no leading number
  (`"to taste"`) are shown unchanged. See [`src/lib/measures.ts`](src/lib/measures.ts).
- Shows real **cuisine, category and tags** instead of inventing star ratings.

## Project structure

```
src/
  api/mealdb.ts        TheMealDB fetch wrappers
  data/dietRules.ts    diet presets → excluded keywords / categories
  lib/
    diet.ts            diet filtering (pure, tested)
    ingredients.ts     pantry-overlap ranking (pure, tested)
    measures.ts        measure parse / scale / convert (pure, tested)
    search.ts          orchestration: find → look up → filter → rank
    normalize.ts       raw TheMealDB → app model
    heuristics.ts      estimated time / difficulty
    storage.ts         localStorage (profile, favorites, pantry)
  hooks/               useProfile, useFavorites
  components/          UI building blocks
  pages/               PlanPage, RecipePage
```

## Possible next steps

Meal planner / weekly calendar, auto-generated shopping list from missing
ingredients, and cloud sync of your profile across devices. The profile and
favorites are stored behind small modules so these can layer on later.
