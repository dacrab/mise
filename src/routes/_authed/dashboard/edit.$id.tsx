import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Navigate, redirect } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { RecipeEditor } from "@/components/recipe/RecipeEditor";
import { isRecipeId } from "@/lib/ids";
import { ensureConvexQuery } from "@/lib/query";
import { pageHead } from "@/lib/route";

export const Route = createFileRoute("/_authed/dashboard/edit/$id")({
  loader: async ({ params, context: { queryClient } }) => {
    if (!isRecipeId(params.id)) throw redirect({ to: "/dashboard", replace: true });
    const recipe = await ensureConvexQuery(queryClient, api.recipes.getById, { id: params.id });
    if (!recipe) throw redirect({ to: "/dashboard", replace: true });
  },
  head: ({ params }) =>
    pageHead("Edit Recipe", "Update your recipe details, ingredients, and steps.", `/dashboard/edit/${params.id}`),
  component: EditRecipePage,
});

function EditRecipePage() {
  const { id } = Route.useParams();
  if (!isRecipeId(id)) return <Navigate to="/dashboard" replace />;
  return <EditRecipeForm id={id} />;
}

function EditRecipeForm({ id }: { id: Id<"recipes"> }) {
  const { data: recipe } = useSuspenseQuery(convexQuery(api.recipes.getById, { id }));
  if (!recipe) return null;
  return <RecipeEditor initialData={recipe} />;
}
