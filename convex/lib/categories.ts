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

export const DIFFICULTIES = ["Easy", "Medium", "Hard", "Expert"] as const;

export function isDifficulty(value: string): boolean {
  return DIFFICULTIES.some((difficulty) => difficulty === value);
}
