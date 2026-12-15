import { describe, expect, it } from "vitest";
import { isRecipeId, isStorageId } from "@/lib/ids";

const VALID_ID = "k979hn7nmwpm2wbxb69v34hq5x846x4y";

describe("Convex id guards", () => {
  it("accepts well-formed recipe and storage ids", () => {
    expect(isRecipeId(VALID_ID)).toBe(true);
    expect(isStorageId(VALID_ID)).toBe(true);
  });

  it("rejects malformed ids", () => {
    expect(isRecipeId("")).toBe(false);
    expect(isRecipeId("short")).toBe(false);
    expect(isStorageId(`${VALID_ID}!`)).toBe(false);
    expect(isStorageId("a".repeat(40))).toBe(false);
  });
});
