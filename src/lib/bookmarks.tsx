import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { createContext, useContext, useMemo } from "react";
import type { RecipeCardData } from "@/lib/recipe";

type BookmarksContextValue = {
  bookmarks: RecipeCardData[] | undefined;
  bookmarkedIds: Set<Id<"recipes">>;
  toggle: (recipeId: Id<"recipes">) => Promise<void>;
};

const BookmarksContext = createContext<BookmarksContextValue | null>(null);

export function BookmarksProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useConvexAuth();
  const bookmarks = useQuery(api.recipes.myBookmarks, isAuthenticated ? {} : "skip");
  const toggleBookmark = useMutation(api.bookmarks.toggleBookmark);

  const value = useMemo<BookmarksContextValue>(
    () => ({
      bookmarks,
      bookmarkedIds: new Set(bookmarks?.map((bookmark) => bookmark._id)),
      toggle: async (recipeId) => {
        await toggleBookmark({ recipeId });
      },
    }),
    [bookmarks, toggleBookmark],
  );

  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
}

export function useBookmarks() {
  const context = useContext(BookmarksContext);
  if (!context) throw new Error("useBookmarks must be used within a BookmarksProvider");
  return context;
}
