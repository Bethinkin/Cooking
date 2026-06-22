import type { Meal } from "../../types";

// Small, hand-built fixtures mirroring TheMealDB's normalized shape, used for
// offline unit tests and component development without hitting the network.

export const beefStew: Meal = {
  id: "1",
  name: "Beef and Mustard Pie",
  category: "Beef",
  area: "British",
  instructions: "Preheat the oven.\nBrown the beef.\nBake for two hours.",
  thumb: "",
  tags: ["Meat", "Pie"],
  youtube: "",
  source: "",
  ingredients: [
    { name: "Beef", measure: "900g" },
    { name: "Plain Flour", measure: "2 tbs" },
    { name: "Onion", measure: "2" },
    { name: "Carrots", measure: "3" },
  ],
};

export const chickenRice: Meal = {
  id: "2",
  name: "Chicken Fajita Rice",
  category: "Chicken",
  area: "Mexican",
  instructions: "Cook the rice.\nFry the chicken.\nCombine and serve.",
  thumb: "",
  tags: ["Spicy"],
  youtube: "",
  source: "",
  ingredients: [
    { name: "Chicken Breast", measure: "2" },
    { name: "Rice", measure: "300g" },
    { name: "Onion", measure: "1" },
    { name: "Pepper", measure: "1" },
  ],
};

export const salmonSalad: Meal = {
  id: "3",
  name: "Grilled Salmon Salad",
  category: "Seafood",
  area: "American",
  instructions: "Grill the salmon. Toss the salad.",
  thumb: "",
  tags: ["Healthy"],
  youtube: "",
  source: "",
  ingredients: [
    { name: "Salmon", measure: "2 fillets" },
    { name: "Lettuce", measure: "1 head" },
    { name: "Lemon", measure: "1" },
    { name: "Olive Oil", measure: "2 tbs" },
  ],
};

export const veggiePasta: Meal = {
  id: "4",
  name: "Tomato Basil Pasta",
  category: "Vegetarian",
  area: "Italian",
  instructions: "Boil the pasta. Make the sauce. Combine.",
  thumb: "",
  tags: ["Pasta"],
  youtube: "",
  source: "",
  ingredients: [
    { name: "Pasta", measure: "300g" },
    { name: "Tomatoes", measure: "4" },
    { name: "Basil", measure: "1 handful" },
    { name: "Parmesan", measure: "50g" },
  ],
};

export const veganCurry: Meal = {
  id: "5",
  name: "Chickpea Coconut Curry",
  category: "Vegan",
  area: "Indian",
  instructions: "Fry the spices. Add chickpeas and coconut. Simmer.",
  thumb: "",
  tags: ["Curry"],
  youtube: "",
  source: "",
  ingredients: [
    { name: "Chickpeas", measure: "400g" },
    { name: "Coconut Milk", measure: "400ml" },
    { name: "Onion", measure: "1" },
    { name: "Rice", measure: "300g" },
  ],
};

export const allFixtures: Meal[] = [
  beefStew,
  chickenRice,
  salmonSalad,
  veggiePasta,
  veganCurry,
];
