import { resolve } from "node:path";
import { sentryVitePlugin } from "@sentry/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

const sentryOrg = process.env["SENTRY_ORG"];
const sentryProject = process.env["SENTRY_PROJECT"];
const sentryAuthToken = process.env["SENTRY_AUTH_TOKEN"];
const sentryConfig =
  sentryOrg && sentryProject && sentryAuthToken
    ? { org: sentryOrg, project: sentryProject, authToken: sentryAuthToken }
    : null;

export default defineConfig({
  resolve: {
    alias: {
      "@/": `${resolve(import.meta.dirname, "src")}/`,
      "convex/_generated/": `${resolve(import.meta.dirname, "convex/_generated")}/`,
      "convex/lib/": `${resolve(import.meta.dirname, "convex/lib")}/`,
    },
  },
  plugins: [
    tanstackStart(),
    nitro({ preset: "vercel", logLevel: 2 }),
    tailwindcss(),
    ...(sentryConfig
      ? [
          sentryVitePlugin({
            ...sentryConfig,
            telemetry: false,
            silent: true,
            sourcemaps: {
              assets: [".vercel/output/static/**"],
            },
          }),
        ]
      : []),
  ],
  build: {
    sourcemap: Boolean(sentryConfig),
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      onwarn(warning, warn) {
        if (warning.code === "MODULE_LEVEL_DIRECTIVE") return;
        warn(warning);
      },
    },
  },
});
