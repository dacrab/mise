import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { recipeFields } from "./lib/validators";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    name: v.optional(v.string()),
    username: v.optional(v.string()),
    email: v.optional(v.string()),
    profileImage: v.optional(v.id("_storage")),
    bio: v.optional(v.string()),
  })
    .index("by_clerkId", ["clerkId"])
    .index("by_username", ["username"]),

  recipes: defineTable(recipeFields)
    .index("by_slug", ["slug"])
    .index("by_user", ["userId"])
    .index("by_status_publishedAt", ["status", "publishedAt"])
    .index("by_category_status_publishedAt", ["category", "status", "publishedAt"])
    .searchIndex("search_recipes", { searchField: "searchText", filterFields: ["status", "category"] }),

  bookmarks: defineTable({
    recipeId: v.id("recipes"),
    userId: v.id("users"),
  })
    .index("by_recipe", ["recipeId"])
    .index("by_user_recipe", ["userId", "recipeId"]),

  rateLimits: defineTable({
    userId: v.id("users"),
    action: v.string(),
  }).index("by_user_action", ["userId", "action"]),
});
