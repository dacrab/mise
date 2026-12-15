import { z } from "zod";

export const DEFAULT_SITE_URL = "https://mise.cooking";

function parse<T>(schema: z.ZodType<T>, value: unknown, fallback: string): T {
  const result = schema.safeParse(value);
  if (!result.success) throw new Error(result.error.issues[0]?.message ?? fallback);
  return result.data;
}

function httpUrl(name: string) {
  return z
    .url(`${name} must be a valid URL`)
    .refine((value) => /^https?:\/\//i.test(value), `${name} must start with http:// or https://`);
}

export function requireEnv(name: string, value: string | undefined): string {
  return parse(z.string({ error: `${name} is required` }).min(1, `${name} is required`), value, `${name} is required`);
}

export function requireUrlEnv(name: string, value: string | undefined): string {
  return parse(httpUrl(name), value, `${name} must be a valid URL`);
}

export function siteUrlEnv(name: string, value: string | undefined): string {
  return parse(httpUrl(name), value || DEFAULT_SITE_URL, `${name} must be a valid URL`);
}

export function optionalUrlEnv(name: string, value: string | undefined): string | undefined {
  if (!value) return undefined;
  return requireUrlEnv(name, value);
}
