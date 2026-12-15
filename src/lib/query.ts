import { convexQuery } from "@convex-dev/react-query";
import type { QueryClient, QueryFunction } from "@tanstack/react-query";
import type { FunctionArgs, FunctionReference, FunctionReturnType } from "convex/server";

type ConvexQueryOptions<F extends FunctionReference<"query">> = {
  queryKey: ["convexQuery", F, FunctionArgs<F>];
  queryFn?: QueryFunction<FunctionReturnType<F>, ["convexQuery", F, FunctionArgs<F>]>;
  staleTime: number;
};

export function convexQueryOptions<F extends FunctionReference<"query">>(
  func: F,
  args: FunctionArgs<F>,
): ConvexQueryOptions<F> {
  return { queryKey: convexQuery(func, args).queryKey, staleTime: Infinity };
}

export function ensureConvexQuery<F extends FunctionReference<"query">>(
  queryClient: QueryClient,
  func: F,
  args: FunctionArgs<F>,
): Promise<FunctionReturnType<F>> {
  return queryClient.ensureQueryData(convexQueryOptions(func, args));
}
