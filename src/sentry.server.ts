import * as Sentry from "@sentry/node";
import { optionalUrlEnv } from "convex/lib/env";

export function initServerSentry() {
  const dsn = optionalUrlEnv("SENTRY_DSN", process.env["SENTRY_DSN"]);
  if (!dsn) return;
  Sentry.init({
    dsn,
    environment: process.env["VERCEL_ENV"] || process.env["NODE_ENV"] || "development",
    tracesSampleRate: 0.1,
  });
}
