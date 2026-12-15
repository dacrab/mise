import { ClockIcon, FireIcon, UserGroupIcon } from "@heroicons/react/24/outline";
import type { api } from "convex/_generated/api";
import type { FunctionReturnType } from "convex/server";

export type RecipeSummary = NonNullable<FunctionReturnType<typeof api.recipes.getById>>;
export type RecipeCardData = FunctionReturnType<typeof api.recipes.getByUser>[number];

type RecipeTiming = {
  prepTime?: number | null;
  cookTime?: number | null;
  servings?: number | null;
  difficulty?: RecipeSummary["difficulty"] | null;
};

export function recipeStats(recipe: RecipeTiming) {
  const stats: Array<{ icon: typeof ClockIcon; label: string; value: string }> = [];
  const totalTime = (recipe.prepTime ?? 0) + (recipe.cookTime ?? 0);

  if (recipe.prepTime != null) stats.push({ icon: ClockIcon, label: "Prep", value: `${recipe.prepTime} min` });
  if (recipe.cookTime != null) stats.push({ icon: FireIcon, label: "Cook", value: `${recipe.cookTime} min` });
  if (totalTime > 0) stats.push({ icon: ClockIcon, label: "Total", value: `${totalTime} min` });
  if (recipe.servings != null) stats.push({ icon: UserGroupIcon, label: "Serves", value: String(recipe.servings) });
  if (recipe.difficulty) stats.push({ icon: FireIcon, label: "Level", value: recipe.difficulty });

  return stats;
}
