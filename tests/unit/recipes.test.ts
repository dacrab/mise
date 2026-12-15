import { ConvexError } from "convex/values";
import { describe, expect, it, vi } from "vitest";
import type { Doc } from "../../convex/_generated/dataModel";
import type { MutationCtx } from "../../convex/_generated/server";
import { isDifficulty } from "../../convex/lib/categories";
import { assertPublishable, assertVideoUrl, buildSearchText, deleteRecipeCascade } from "../../convex/lib/recipes";

describe("buildSearchText", () => {
  it("joins non-empty recipe fields with newlines", () => {
    expect(
      buildSearchText({
        title: "Soup",
        description: "  Warm  ",
        category: "Soups",
        ingredients: ["Water", "  "],
        steps: ["Boil", ""],
      }),
    ).toBe("Soup\n  Warm  \nSoups\nWater\nBoil");
  });

  it("skips an omitted description", () => {
    expect(buildSearchText({ title: "Toast", category: "General", ingredients: [], steps: ["Toast bread"] })).toBe(
      "Toast\nGeneral\nToast bread",
    );
  });
});

describe("assertVideoUrl", () => {
  it.each([undefined, "", "   ", "https://example.com/video", "http://example.com"])("accepts %s", (value) => {
    expect(() => assertVideoUrl(value)).not.toThrow();
  });

  it("rejects malformed or non-http URLs", () => {
    expect(() => assertVideoUrl("not a url")).toThrow(ConvexError);
    expect(() => assertVideoUrl("javascript:alert(1)")).toThrow(ConvexError);
    expect(() => assertVideoUrl("ftp://example.com/video")).toThrow(ConvexError);
  });
});

describe("assertPublishable", () => {
  const base = { status: "published", title: "Soup", ingredients: ["Water"], steps: ["Boil"] };

  it("allows drafts without content", () => {
    expect(() => assertPublishable({ status: "draft", title: "", ingredients: [], steps: [] })).not.toThrow();
  });

  it("requires a title, an ingredient, and a step to publish", () => {
    expect(() => assertPublishable(base)).not.toThrow();
    expect(() => assertPublishable({ ...base, title: "  " })).toThrow(ConvexError);
    expect(() => assertPublishable({ ...base, ingredients: [" "] })).toThrow(ConvexError);
    expect(() => assertPublishable({ ...base, steps: [] })).toThrow(ConvexError);
  });
});

describe("isDifficulty", () => {
  it("only accepts known difficulty values", () => {
    expect(isDifficulty("Easy")).toBe(true);
    expect(isDifficulty("Expert")).toBe(true);
    expect(isDifficulty("Impossible")).toBe(false);
    expect(isDifficulty("easy")).toBe(false);
  });
});

describe("deleteRecipeCascade", () => {
  function makeCtx(bookmarks: Array<{ _id: string }>) {
    const constraints: Array<{ field: string; value: unknown }> = [];
    const collect = vi.fn(async () => bookmarks);
    const withIndex = vi.fn((_index: string, build?: (q: unknown) => unknown) => {
      const q = {
        eq: (field: string, value: unknown) => {
          constraints.push({ field, value });
          return q;
        },
      };
      build?.(q);
      return { collect };
    });
    const query = vi.fn(() => ({ withIndex }));
    const deleteFn = vi.fn(async (_id: string) => {});
    const storageDelete = vi.fn(async (_id: string) => {});
    const ctx = {
      db: { query, delete: deleteFn },
      storage: { delete: storageDelete },
    } as unknown as MutationCtx;
    return { ctx, query, withIndex, constraints, deleteFn, storageDelete };
  }

  it("deletes bookmarks, the cover image, and the recipe", async () => {
    const { ctx, query, withIndex, constraints, deleteFn, storageDelete } = makeCtx([{ _id: "bookmark-1" }]);
    const recipe = { _id: "recipe-1", coverImage: "image-1" } as unknown as Doc<"recipes">;

    await deleteRecipeCascade(ctx, recipe);

    expect(query).toHaveBeenCalledWith("bookmarks");
    expect(withIndex.mock.calls[0]?.[0]).toBe("by_recipe");
    expect(constraints).toEqual([{ field: "recipeId", value: "recipe-1" }]);
    expect(deleteFn).toHaveBeenCalledWith("bookmark-1");
    expect(deleteFn).toHaveBeenCalledWith("recipe-1");
    expect(storageDelete).toHaveBeenCalledWith("image-1");
  });

  it("skips storage deletion when there is no cover image", async () => {
    const { ctx, deleteFn, storageDelete } = makeCtx([]);
    const recipe = { _id: "recipe-2" } as unknown as Doc<"recipes">;

    await deleteRecipeCascade(ctx, recipe);

    expect(deleteFn).toHaveBeenCalledWith("recipe-2");
    expect(storageDelete).not.toHaveBeenCalled();
  });
});
