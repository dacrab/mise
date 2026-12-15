import { describe, expect, it } from "vitest";
import { DEFAULT_SITE_URL, optionalUrlEnv, requireEnv, requireUrlEnv, siteUrlEnv } from "../../convex/lib/env";

describe("requireEnv", () => {
  it("returns non-empty values", () => {
    expect(requireEnv("SECRET", "value")).toBe("value");
  });

  it("rejects missing or empty values", () => {
    expect(() => requireEnv("SECRET", undefined)).toThrow("SECRET is required");
    expect(() => requireEnv("SECRET", "")).toThrow("SECRET is required");
  });
});

describe("requireUrlEnv", () => {
  it("accepts http and https URLs", () => {
    expect(requireUrlEnv("URL", "https://example.com")).toBe("https://example.com");
    expect(requireUrlEnv("URL", "http://localhost:3000")).toBe("http://localhost:3000");
  });

  it("rejects missing, malformed, and non-http URLs", () => {
    expect(() => requireUrlEnv("URL", undefined)).toThrow("URL must be a valid URL");
    expect(() => requireUrlEnv("URL", "not-a-url")).toThrow("URL must be a valid URL");
    expect(() => requireUrlEnv("URL", "ftp://example.com")).toThrow("URL must start with http:// or https://");
  });
});

describe("siteUrlEnv", () => {
  it("falls back to the default site URL", () => {
    expect(siteUrlEnv("VITE_SITE_URL", undefined)).toBe(DEFAULT_SITE_URL);
    expect(siteUrlEnv("VITE_SITE_URL", "")).toBe(DEFAULT_SITE_URL);
  });

  it("rejects invalid configured URLs", () => {
    expect(() => siteUrlEnv("VITE_SITE_URL", "not-a-url")).toThrow("VITE_SITE_URL must be a valid URL");
  });
});

describe("optionalUrlEnv", () => {
  it("returns undefined when unset and validates configured values", () => {
    expect(optionalUrlEnv("SENTRY_DSN", undefined)).toBeUndefined();
    expect(optionalUrlEnv("SENTRY_DSN", "")).toBeUndefined();
    expect(optionalUrlEnv("SENTRY_DSN", "https://key@sentry.io/1")).toBe("https://key@sentry.io/1");
    expect(() => optionalUrlEnv("SENTRY_DSN", "bad")).toThrow("SENTRY_DSN must be a valid URL");
  });
});
