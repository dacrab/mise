import { ConvexError } from "convex/values";
import { describe, expect, it } from "vitest";
import { assertProfileFields } from "../../convex/lib/account";
import { MAX_BIO_LENGTH, MAX_NAME_LENGTH } from "../../convex/lib/limits";

describe("assertProfileFields", () => {
  it("accepts trimmed names at the length limits", () => {
    expect(() => assertProfileFields({})).not.toThrow();
    expect(() => assertProfileFields({ name: "a".repeat(MAX_NAME_LENGTH) })).not.toThrow();
    expect(() => assertProfileFields({ bio: "a".repeat(MAX_BIO_LENGTH) })).not.toThrow();
  });

  it("rejects empty, whitespace-only, or overlong names", () => {
    expect(() => assertProfileFields({ name: "" })).toThrow(ConvexError);
    expect(() => assertProfileFields({ name: "   " })).toThrow(ConvexError);
    expect(() => assertProfileFields({ name: "a".repeat(MAX_NAME_LENGTH + 1) })).toThrow(ConvexError);
  });

  it("rejects overlong bios", () => {
    expect(() => assertProfileFields({ bio: "a".repeat(MAX_BIO_LENGTH + 1) })).toThrow(ConvexError);
  });
});
