import { clerkMiddleware } from "@clerk/tanstack-react-start/server";
import { createCsrfMiddleware, createStart } from "@tanstack/react-start";
import { requireEnv } from "convex/lib/env";

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
  requestMiddleware: [
    csrfMiddleware,
    clerkMiddleware({
      publishableKey: requireEnv("VITE_CLERK_PUBLISHABLE_KEY", import.meta.env["VITE_CLERK_PUBLISHABLE_KEY"]),
      secretKey: requireEnv("CLERK_SECRET_KEY", process.env["CLERK_SECRET_KEY"]),
    }),
  ],
}));
