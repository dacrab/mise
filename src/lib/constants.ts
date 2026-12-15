import { siteUrlEnv } from "convex/lib/env";

export const APP_NAME = "Mise";
export const APP_TITLE_SUFFIX = ` — ${APP_NAME}`;
export const APP_DESCRIPTION = "A quiet corner of the internet for home cooks to share the recipes they actually make.";
export const COPYRIGHT_YEAR = new Date().getFullYear();
export const SITE_URL = siteUrlEnv("VITE_SITE_URL", import.meta.env["VITE_SITE_URL"]);

export const FOOTER_LINKS = [
  { to: "/about", label: "About" },
  { to: "/privacy", label: "Privacy" },
  { to: "/terms", label: "Terms" },
] as const;

export const FEED_PAGE_SIZE = 24;
