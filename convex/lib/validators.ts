import { paginationResultValidator } from "convex/server";
import { v } from "convex/values";
import { RECIPE_CATEGORIES } from "./categories";

const category = v.union(...RECIPE_CATEGORIES.map((name) => v.literal(name)));
const status = v.union(v.literal("draft"), v.literal("published"));

export const recipeFields = {
  slug: v.string(),
  title: v.string(),
  description: v.optional(v.string()),
  category,
  ingredients: v.array(v.string()),
  steps: v.array(v.string()),
  coverImage: v.optional(v.id("_storage")),
  videoUrl: v.optional(v.string()),
  status,
  userId: v.id("users"),
  servings: v.optional(v.number()),
  prepTime: v.optional(v.number()),
  cookTime: v.optional(v.number()),
  difficulty: v.optional(v.string()),
  updatedAt: v.optional(v.number()),
  publishedAt: v.optional(v.number()),
  searchText: v.string(),
};

export const recipeInputFields = {
  title: recipeFields.title,
  description: recipeFields.description,
  category: recipeFields.category,
  ingredients: recipeFields.ingredients,
  steps: recipeFields.steps,
  coverImage: recipeFields.coverImage,
  videoUrl: recipeFields.videoUrl,
  status: recipeFields.status,
  servings: recipeFields.servings,
  prepTime: recipeFields.prepTime,
  cookTime: recipeFields.cookTime,
  difficulty: recipeFields.difficulty,
};

const { searchText: _searchText, ...publicRecipeFields } = recipeFields;

const recipeDocFields = {
  _id: v.id("recipes"),
  _creationTime: v.number(),
  ...publicRecipeFields,
};

export const recipeWithCover = v.object({
  ...recipeDocFields,
  coverImageUrl: v.union(v.string(), v.null()),
});

export const recipePage = paginationResultValidator(recipeWithCover);

export const recipeDetail = v.object({
  ...recipeDocFields,
  coverImageUrl: v.union(v.string(), v.null()),
  author: v.union(
    v.object({
      name: v.optional(v.string()),
      username: v.optional(v.string()),
      profileImageUrl: v.union(v.string(), v.null()),
    }),
    v.null(),
  ),
  isBookmarked: v.boolean(),
});

const userFields = {
  _id: v.id("users"),
  _creationTime: v.number(),
  clerkId: v.string(),
  name: v.optional(v.string()),
  username: v.optional(v.string()),
  email: v.optional(v.string()),
  profileImage: v.optional(v.id("_storage")),
  bio: v.optional(v.string()),
};

export const currentUser = v.object({
  ...userFields,
  profileImageUrl: v.union(v.string(), v.null()),
});

export const publicUser = v.object({
  _id: v.id("users"),
  name: v.optional(v.string()),
  username: v.optional(v.string()),
  bio: v.optional(v.string()),
  profileImageUrl: v.union(v.string(), v.null()),
});

export const slugEntry = v.object({
  slug: v.string(),
  updatedAt: v.number(),
});
