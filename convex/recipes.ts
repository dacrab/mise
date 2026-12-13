import { paginationOptsValidator } from "convex/server";
import { ConvexError, type ObjectType, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { getCurrentUser, requireUser } from "./lib/auth";
import type { RecipeCategory } from "./lib/categories";
import { DIFFICULTIES } from "./lib/categories";
import { MAX_MINUTES, MAX_SERVINGS, MAX_TITLE_LENGTH, MIN_MINUTES, MIN_SERVINGS } from "./lib/limits";
import { assertImageUpload, storageUrl } from "./lib/media";
import { checkRateLimit } from "./lib/rateLimit";
import { buildSearchText, deleteRecipeCascade, generateSlug } from "./lib/recipes";
import {
  recipeCard,
  recipeCardPage,
  recipeDetail,
  recipeFields,
  recipeInputFields,
  recipeWithCover,
  slugEntry,
} from "./lib/validators";

const MAX_RECIPES_PER_QUERY = 100;
const MAX_BOOKMARKS_PER_QUERY = 100;
const SITEMAP_SLUG_LIMIT = 1000;

async function generateUniqueSlug(ctx: MutationCtx, title: string, recipeId?: Id<"recipes">): Promise<string> {
  const base = generateSlug(title);
  let counter = 0;
  for (;;) {
    const candidate = counter === 0 ? base : `${base}-${counter.toString(36)}`;
    const existing = await ctx.db
      .query("recipes")
      .withIndex("by_slug", (q) => q.eq("slug", candidate))
      .first();
    if (!existing || existing._id === recipeId) return candidate;
    counter++;
  }
}

async function withCoverUrl<T extends { coverImage?: Id<"_storage">; searchText?: string }>(
  ctx: QueryCtx,
  item: T,
): Promise<Omit<T, "searchText"> & { coverImageUrl: string | null }> {
  const { searchText: _searchText, ...rest } = item;
  return {
    ...rest,
    coverImageUrl: await storageUrl(ctx, item.coverImage),
  };
}

async function withCoverUrls<T extends { coverImage?: Id<"_storage">; searchText?: string }>(
  ctx: QueryCtx,
  items: T[],
): Promise<Array<Omit<T, "searchText"> & { coverImageUrl: string | null }>> {
  return Promise.all(items.map((item) => withCoverUrl(ctx, item)));
}

function toCard(recipe: Doc<"recipes">) {
  return {
    _id: recipe._id,
    _creationTime: recipe._creationTime,
    slug: recipe.slug,
    title: recipe.title,
    description: recipe.description,
    category: recipe.category,
    coverImage: recipe.coverImage,
    status: recipe.status,
    updatedAt: recipe.updatedAt,
  };
}

function publishedRecipesQuery(ctx: QueryCtx, category?: RecipeCategory) {
  return category
    ? ctx.db
        .query("recipes")
        .withIndex("by_category_status_publishedAt", (q) => q.eq("category", category).eq("status", "published"))
    : ctx.db.query("recipes").withIndex("by_status_publishedAt", (q) => q.eq("status", "published"));
}

async function getRecipesByUser(ctx: QueryCtx, userId: Id<"users">, includeDrafts: boolean) {
  const recipes = await (includeDrafts
    ? ctx.db.query("recipes").withIndex("by_user", (q) => q.eq("userId", userId))
    : ctx.db.query("recipes").withIndex("by_user_status", (q) => q.eq("userId", userId).eq("status", "published"))
  )
    .order("desc")
    .take(MAX_RECIPES_PER_QUERY);
  return withCoverUrls(ctx, recipes.map(toCard));
}

export const list = query({
  args: {
    paginationOpts: paginationOptsValidator,
    search: v.optional(v.string()),
    category: v.optional(recipeFields.category),
  },
  returns: recipeCardPage,
  handler: async (ctx, { paginationOpts, search, category }) => {
    const opts = { ...paginationOpts, numItems: Math.min(paginationOpts.numItems, MAX_RECIPES_PER_QUERY) };

    const results = search
      ? await ctx.db
          .query("recipes")
          .withSearchIndex("search_recipes", (q) => {
            let query = q.search("searchText", search);
            if (category) query = query.eq("category", category);
            return query.eq("status", "published");
          })
          .paginate(opts)
      : await publishedRecipesQuery(ctx, category).order("desc").paginate(opts);

    return { ...results, page: await withCoverUrls(ctx, results.page.map(toCard)) };
  },
});

export const listSlugs = query({
  args: {},
  returns: v.array(slugEntry),
  handler: async (ctx) => {
    const recipes = await ctx.db
      .query("recipes")
      .withIndex("by_status_publishedAt", (q) => q.eq("status", "published"))
      .order("desc")
      .take(SITEMAP_SLUG_LIMIT);
    return recipes.map((r) => ({ slug: r.slug, updatedAt: r.updatedAt ?? r.publishedAt ?? r._creationTime }));
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  returns: v.union(recipeDetail, v.null()),
  handler: async (ctx, { slug }) => {
    const recipe = await ctx.db
      .query("recipes")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .first();
    if (!recipe) return null;

    const currentUser = await getCurrentUser(ctx);
    if (recipe.status !== "published" && recipe.userId !== currentUser?._id) return null;

    const author = await ctx.db.get(recipe.userId);
    const isBookmarked = currentUser
      ? !!(await ctx.db
          .query("bookmarks")
          .withIndex("by_user_recipe", (q) => q.eq("userId", currentUser._id).eq("recipeId", recipe._id))
          .first())
      : false;

    return {
      ...(await withCoverUrl(ctx, recipe)),
      author: author
        ? {
            name: author.name,
            username: author.username,
            profileImageUrl: await storageUrl(ctx, author.profileImage),
          }
        : null,
      isBookmarked,
    };
  },
});

export const getByUser = query({
  args: { userId: v.id("users") },
  returns: v.array(recipeCard),
  handler: async (ctx, { userId }) => getRecipesByUser(ctx, userId, false),
});

export const myRecipes = query({
  args: {},
  returns: v.array(recipeCard),
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    return getRecipesByUser(ctx, user._id, true);
  },
});

export const myBookmarks = query({
  args: {},
  returns: v.array(recipeCard),
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    const bookmarks = await ctx.db
      .query("bookmarks")
      .withIndex("by_user_recipe", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(MAX_BOOKMARKS_PER_QUERY);
    const recipes = (await Promise.all(bookmarks.map((b) => ctx.db.get(b.recipeId)))).filter(
      (r): r is NonNullable<typeof r> => r !== null && r.status === "published",
    );
    return withCoverUrls(ctx, recipes.map(toCard));
  },
});

export const getById = query({
  args: { id: v.id("recipes") },
  returns: v.union(recipeWithCover, v.null()),
  handler: async (ctx, { id }) => {
    const recipe = await ctx.db.get(id);
    if (!recipe) return null;
    if (recipe.status !== "published") {
      const user = await getCurrentUser(ctx);
      if (recipe.userId !== user?._id) return null;
    }
    return withCoverUrl(ctx, recipe);
  },
});

type RecipeArgs = ObjectType<typeof recipeInputFields>;

function assertVideoUrl(videoUrl: string | undefined) {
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

function assertPublishable(args: Pick<RecipeArgs, "status" | "title" | "ingredients" | "steps">) {
  if (args.status !== "published") return;
  const hasText = (items: string[]) => items.some((item) => item.trim() !== "");
  if (!(args.title.trim() && hasText(args.ingredients) && hasText(args.steps))) {
    throw new ConvexError("Published recipes need a title, at least one ingredient, and one step");
  }
}

async function validateRecipeArgs(ctx: MutationCtx, args: RecipeArgs) {
  assertPublishable(args);
  assertVideoUrl(args.videoUrl);
  await assertImageUpload(ctx, args.coverImage);

  if (args.title.length > MAX_TITLE_LENGTH) {
    throw new ConvexError(`Title must be under ${MAX_TITLE_LENGTH} characters`);
  }
  if (args.difficulty !== undefined && !(DIFFICULTIES as readonly string[]).includes(args.difficulty)) {
    throw new ConvexError(`Difficulty must be one of: ${DIFFICULTIES.join(", ")}`);
  }
  const outOfRange = (value: number | undefined, min: number, max: number) =>
    value !== undefined && (value < min || value > max);
  if (outOfRange(args.prepTime, MIN_MINUTES, MAX_MINUTES)) {
    throw new ConvexError(`Prep time must be between ${MIN_MINUTES} and ${MAX_MINUTES} minutes`);
  }
  if (outOfRange(args.cookTime, MIN_MINUTES, MAX_MINUTES)) {
    throw new ConvexError(`Cook time must be between ${MIN_MINUTES} and ${MAX_MINUTES} minutes`);
  }
  if (outOfRange(args.servings, MIN_SERVINGS, MAX_SERVINGS)) {
    throw new ConvexError(`Servings must be between ${MIN_SERVINGS} and ${MAX_SERVINGS}`);
  }
}

export const create = mutation({
  args: recipeInputFields,
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    await checkRateLimit(ctx, user._id, "recipe:create");
    await validateRecipeArgs(ctx, args);

    const slug = await generateUniqueSlug(ctx, args.title);
    const now = Date.now();
    await ctx.db.insert("recipes", {
      ...args,
      slug,
      userId: user._id,
      updatedAt: now,
      searchText: buildSearchText(args),
      ...(args.status === "published" ? { publishedAt: now } : {}),
    });
    return null;
  },
});

export const update = mutation({
  args: { id: v.id("recipes"), ...recipeInputFields },
  returns: v.null(),
  handler: async (ctx, { id, ...args }) => {
    const user = await requireUser(ctx);
    await checkRateLimit(ctx, user._id, "recipe:update");
    const recipe = await ctx.db.get(id);
    if (!recipe || recipe.userId !== user._id) throw new ConvexError("Recipe not found");
    await validateRecipeArgs(ctx, args);

    const slug = args.title === recipe.title ? recipe.slug : await generateUniqueSlug(ctx, args.title, id);
    const now = Date.now();
    const publishedAt = args.status === "published" ? (recipe.publishedAt ?? now) : recipe.publishedAt;

    await ctx.db.patch(id, {
      ...args,
      slug,
      updatedAt: now,
      searchText: buildSearchText(args),
      ...(publishedAt === undefined ? {} : { publishedAt }),
    });

    if (args.coverImage !== undefined && recipe.coverImage && recipe.coverImage !== args.coverImage) {
      await ctx.storage.delete(recipe.coverImage);
    }
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("recipes") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    const user = await requireUser(ctx);
    const recipe = await ctx.db.get(id);
    if (!recipe || recipe.userId !== user._id) throw new ConvexError("Recipe not found");
    await deleteRecipeCascade(ctx, recipe);
    return null;
  },
});
