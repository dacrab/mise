import { ClerkProvider, useAuth } from "@clerk/tanstack-react-start";
import { ConvexQueryClient } from "@convex-dev/react-query";
import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { requireEnv, requireUrlEnv } from "convex/lib/env";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { ToastProvider } from "@/components/ui/Toast";
import { BookmarksProvider } from "@/lib/bookmarks";
import { routeTree } from "./routeTree.gen";

const CONVEX_URL = requireUrlEnv("VITE_CONVEX_URL", import.meta.env["VITE_CONVEX_URL"]);
const CLERK_PUBLISHABLE_KEY = requireEnv("VITE_CLERK_PUBLISHABLE_KEY", import.meta.env["VITE_CLERK_PUBLISHABLE_KEY"]);

function createAppRouter() {
  const convexQueryClient = new ConvexQueryClient(CONVEX_URL);
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        queryKeyHashFn: convexQueryClient.hashFn(),
        queryFn: convexQueryClient.queryFn(),
        staleTime: 0,
        gcTime: 1000 * 60 * 5,
      },
    },
  });
  convexQueryClient.connect(queryClient);

  const router = createRouter({
    routeTree,
    defaultPreload: "intent",
    defaultViewTransition: true,
    context: { queryClient },
    scrollRestoration: true,
    // biome-ignore lint/correctness/noComponentHookFactories: InnerWrap closes over this router's clients and is created once per router.
    InnerWrap: ({ children }) => (
      <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY}>
        <ConvexProviderWithClerk client={convexQueryClient.convexClient} useAuth={useAuth}>
          <ToastProvider>
            <BookmarksProvider>{children}</BookmarksProvider>
          </ToastProvider>
        </ConvexProviderWithClerk>
      </ClerkProvider>
    ),
  });

  setupRouterSsrQueryIntegration({ router, queryClient });

  return router;
}

let clientRouter: ReturnType<typeof createAppRouter> | undefined;

export function getRouter() {
  if (typeof document !== "undefined") {
    if (!clientRouter) clientRouter = createAppRouter();
    return clientRouter;
  }
  return createAppRouter();
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
