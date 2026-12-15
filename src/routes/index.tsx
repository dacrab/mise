import { createFileRoute } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { RECIPE_CATEGORIES } from "convex/lib/categories";
import { z } from "zod";
import { HomePage } from "@/components/home/HomePage";
import { FEED_PAGE_SIZE } from "@/lib/constants";
import { ensureConvexQuery } from "@/lib/query";
import { pageHead } from "@/lib/route";

const searchSchema = z.object({
  q: z.string().trim().optional().catch(undefined),
  category: z.enum(RECIPE_CATEGORIES).optional().catch(undefined),
});

export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ q: search.q, category: search.category }),
  loader: async ({ context: { queryClient }, deps }) => {
    await ensureConvexQuery(queryClient, api.recipes.list, {
      paginationOpts: { numItems: FEED_PAGE_SIZE, cursor: null },
      ...(deps.q ? { search: deps.q } : {}),
      ...(deps.category ? { category: deps.category } : {}),
    });
  },
  component: HomeRoute,
  head: () =>
    pageHead(
      "Recipes made to be shared",
      "Discover and share recipes from home cooks. No ads, no algorithms — just good food.",
      "/",
    ),
});

function HomeRoute() {
  const { q, category } = Route.useSearch();
  return <HomePage key={`${q ?? ""}|${category ?? ""}`} q={q} category={category} />;
}
