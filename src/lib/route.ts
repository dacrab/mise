import { z } from "zod";
import { APP_NAME, APP_TITLE_SUFFIX, SITE_URL } from "@/lib/constants";

export function pageHead(
  title: string,
  description: string,
  path = "/",
  options?: { image?: string | null | undefined; type?: string | undefined },
) {
  const url = new URL(path, SITE_URL).toString();
  const fullTitle = `${title}${APP_TITLE_SUFFIX}`;

  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:site_name", content: APP_NAME },
      { property: "og:type", content: options?.type ?? "website" },
      { property: "og:url", content: url },
      ...(options?.image ? [{ property: "og:image", content: options.image }] : []),
      { name: "twitter:card", content: options?.image ? "summary_large_image" : "summary" },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export const redirectSearchSchema = z.object({ redirect: z.string().optional() });
