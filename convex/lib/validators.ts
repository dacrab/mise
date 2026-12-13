import { paginationResultValidator } from "convex/server";
import { v } from "convex/values";
import { RECIPE_CATEGORIES } from "./categories";

const category = v.union(...RECIPE_CATEGORIES.map((name) => v.literal(name)));
const status = v.union(v.literal("draft"), v.literal("published"));

export const recipeInputFields = {
  title: v.string(),
  description: v.optional(v.string()),
  category,
  ingredients: v.array(v.string()),
  steps: v.array(v.string()),
  coverImage: v.optional(v.id("_storage")),
  videoUrl: v.optional(v.string()),
  status,
  servings: v.optional(v.number()),
  prepTime: v.optional(v.number()),
  cookTime: v.optional(v.number()),
  difficulty: v.optional(v.string()),
};

export const recipeFields = {
  slug: v.string(),
  userId: v.id("users"),
  updatedAt: v.optional(v.number()),
  publishedAt: v.optional(v.number()),
  searchText: v.string(),
  ...recipeInputFields,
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

const {
  ingredients: _ingredients,
  steps: _steps,
  videoUrl: _videoUrl,
  servings: _servings,
  prepTime: _prepTime,
  cookTime: _cookTime,
  difficulty: _difficulty,
  publishedAt: _publishedAt,
  userId: _userId,
  ...cardDocFields
} = recipeDocFields;

export const recipeCard = v.object({
  ...cardDocFields,
  coverImageUrl: v.union(v.string(), v.null()),
});

export const recipeCardPage = paginationResultValidator(recipeCard);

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

export const userFields = {
  clerkId: v.string(),
  name: v.optional(v.string()),
  username: v.optional(v.string()),
  email: v.optional(v.string()),
  profileImage: v.optional(v.id("_storage")),
  bio: v.optional(v.string()),
};

const { clerkId: _clerkId, profileImage: _profileImage, ...currentUserFields } = userFields;

export const currentUser = v.object({
  _id: v.id("users"),
  _creationTime: v.number(),
  ...currentUserFields,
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
