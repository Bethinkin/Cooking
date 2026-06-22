import type { DietId } from "../types";

export interface DietRule {
  id: DietId;
  label: string;
  /** Short helper text shown in the filter UI. */
  description: string;
  /** Ingredient keywords that disqualify a recipe (case-insensitive, word-aware). */
  excludeKeywords: string[];
  /** TheMealDB categories to drop outright. */
  excludeCategories: string[];
}

// Shared keyword groups so rules stay consistent and DRY.
const BEEF = ["beef", "steak", "veal", "oxtail", "brisket"];
const PORK = [
  "pork",
  "bacon",
  "ham",
  "prosciutto",
  "pancetta",
  "chorizo",
  "sausage",
  "salami",
  "lardons",
];
const POULTRY = ["chicken", "turkey", "duck", "goose", "poussin"];
const LAMB = ["lamb", "mutton"];
const GAME = ["venison", "rabbit"];
const FISH = [
  "fish",
  "salmon",
  "tuna",
  "cod",
  "haddock",
  "trout",
  "mackerel",
  "anchov",
  "sardine",
  "tilapia",
  "bass",
  "halibut",
];
const SHELLFISH = [
  "shrimp",
  "prawn",
  "crab",
  "lobster",
  "clam",
  "mussel",
  "oyster",
  "scallop",
  "squid",
  "calamari",
  "octopus",
  "crayfish",
];
const DAIRY = [
  "milk",
  "cheese",
  "butter",
  "cream",
  "yoghurt",
  "yogurt",
  "ghee",
  "custard",
  "mascarpone",
  "parmesan",
  "mozzarella",
  "ricotta",
];
const EGG = ["egg"];
const GLUTEN = [
  "flour",
  "bread",
  "pasta",
  "noodle",
  "spaghetti",
  "macaroni",
  "couscous",
  "barley",
  "bulgur",
  "soy sauce",
  "breadcrumb",
  "tortilla",
  "cracker",
  "wheat",
];
const NUTS = [
  "almond",
  "walnut",
  "cashew",
  "pecan",
  "pistachio",
  "hazelnut",
  "peanut",
  "macadamia",
  "pine nut",
];

const ALL_MEAT = [...BEEF, ...PORK, ...POULTRY, ...LAMB, ...GAME];
const ALL_ANIMAL = [...ALL_MEAT, ...FISH, ...SHELLFISH, ...DAIRY, ...EGG, "honey", "gelatin"];

export const DIET_RULES: Record<DietId, DietRule> = {
  vegetarian: {
    id: "vegetarian",
    label: "Vegetarian",
    description: "No meat, poultry, fish or shellfish.",
    excludeKeywords: [...ALL_MEAT, ...FISH, ...SHELLFISH, "gelatin"],
    excludeCategories: ["Beef", "Chicken", "Pork", "Lamb", "Seafood", "Goat"],
  },
  vegan: {
    id: "vegan",
    label: "Vegan",
    description: "No animal products at all.",
    excludeKeywords: ALL_ANIMAL,
    excludeCategories: [
      "Beef",
      "Chicken",
      "Pork",
      "Lamb",
      "Seafood",
      "Goat",
      "Breakfast",
    ],
  },
  pescatarian: {
    id: "pescatarian",
    label: "Pescatarian",
    description: "Fish and shellfish OK, no other meat.",
    excludeKeywords: ALL_MEAT,
    excludeCategories: ["Beef", "Chicken", "Pork", "Lamb", "Goat"],
  },
  "no-beef": {
    id: "no-beef",
    label: "No beef",
    description: "Excludes beef, steak and veal.",
    excludeKeywords: BEEF,
    excludeCategories: ["Beef"],
  },
  "no-pork": {
    id: "no-pork",
    label: "No pork",
    description: "Excludes pork, bacon, ham and cured meats.",
    excludeKeywords: PORK,
    excludeCategories: ["Pork"],
  },
  "no-shellfish": {
    id: "no-shellfish",
    label: "No shellfish",
    description: "Excludes shrimp, crab, clams and more.",
    excludeKeywords: SHELLFISH,
    excludeCategories: [],
  },
  "dairy-free": {
    id: "dairy-free",
    label: "Dairy-free",
    description: "No milk, cheese, butter or cream.",
    excludeKeywords: DAIRY,
    excludeCategories: [],
  },
  "gluten-free": {
    id: "gluten-free",
    label: "Gluten-free",
    description: "Avoids wheat, pasta, bread and flour.",
    excludeKeywords: GLUTEN,
    excludeCategories: [],
  },
  "nut-free": {
    id: "nut-free",
    label: "Nut-free",
    description: "Excludes tree nuts and peanuts.",
    excludeKeywords: NUTS,
    excludeCategories: [],
  },
};

export const DIET_LIST: DietRule[] = Object.values(DIET_RULES);
