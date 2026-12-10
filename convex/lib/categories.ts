export const RECIPE_CATEGORIES = [
  "General",
  "Salads",
  "Pasta",
  "Chicken",
  "Beef & Lamb",
  "Seafood",
  "Vegetarian",
  "Soups",
  "Desserts",
  "Baking",
  "Quick & Easy",
] as const;

export type RecipeCategory = (typeof RECIPE_CATEGORIES)[number];
