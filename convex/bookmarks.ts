import { ConvexError, v } from "convex/values";
import { mutation } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { checkRateLimit } from "./lib/rateLimit";

export const toggleBookmark = mutation({
  args: { recipeId: v.id("recipes") },
  returns: v.null(),
  handler: async (ctx, { recipeId }) => {
    const user = await requireUser(ctx);
    await checkRateLimit(ctx, user._id, "bookmark:toggle");

    const recipe = await ctx.db.get(recipeId);
    if (recipe?.status !== "published") throw new ConvexError("Recipe not found");

    const existing = await ctx.db
      .query("bookmarks")
      .withIndex("by_user_recipe", (q) => q.eq("userId", user._id).eq("recipeId", recipeId))
      .first();

    if (existing) {
      await ctx.db.delete(existing._id);
      return null;
    }

    await ctx.db.insert("bookmarks", { recipeId, userId: user._id });
    return null;
  },
});
