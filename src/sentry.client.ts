import * as Sentry from "@sentry/react";
import { optionalUrlEnv } from "convex/lib/env";

export function initClientSentry() {
  const dsn = optionalUrlEnv("VITE_SENTRY_DSN", import.meta.env["VITE_SENTRY_DSN"]);
  if (!dsn) return;
  Sentry.init({
    dsn,
    environment: import.meta.env["VITE_VERCEL_ENV"] || import.meta.env.MODE || "development",
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0.05,
    replaysOnErrorSampleRate: 1.0,
    integrations: [Sentry.browserTracingIntegration(), Sentry.replayIntegration()],
  });
}
