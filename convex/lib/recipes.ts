import { ConvexError } from "convex/values";
import type { Doc } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";

type SearchableRecipe = {
  title: string;
  description?: string;
  category: string;
  ingredients: string[];
  steps: string[];
};

export function generateSlug(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "recipe"
  );
}

export function buildSearchText(recipe: SearchableRecipe): string {
  return [recipe.title, recipe.description, recipe.category, ...recipe.ingredients, ...recipe.steps]
    .filter((part): part is string => Boolean(part?.trim()))
    .join("\n");
}

export function assertVideoUrl(videoUrl: string | undefined): void {
  if (videoUrl === undefined || videoUrl.trim() === "") return;

  let parsed: URL;
  try {
    parsed = new URL(videoUrl);
  } catch {
    throw new ConvexError("Video URL must be a valid link");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new ConvexError("Video URL must start with http:// or https://");
  }
}

export function assertPublishable(args: {
  status: string;
  title: string;
  ingredients: string[];
  steps: string[];
}): void {
  if (args.status !== "published") return;
  const hasText = (items: string[]) => items.some((item) => item.trim() !== "");
  if (!(args.title.trim() && hasText(args.ingredients) && hasText(args.steps))) {
    throw new ConvexError("Published recipes need a title, at least one ingredient, and one step");
  }
}

export async function deleteRecipeCascade(ctx: MutationCtx, recipe: Doc<"recipes">): Promise<void> {
  const bookmarks = await ctx.db
    .query("bookmarks")
    .withIndex("by_recipe", (q) => q.eq("recipeId", recipe._id))
    .collect();

  const ops: Promise<void>[] = bookmarks.map((bookmark) => ctx.db.delete(bookmark._id));
  if (recipe.coverImage) ops.push(ctx.storage.delete(recipe.coverImage));
  ops.push(ctx.db.delete(recipe._id));
  await Promise.all(ops);
}
