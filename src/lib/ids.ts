import type { Id } from "convex/_generated/dataModel";

const CONVEX_ID_PATTERN = /^[A-Za-z0-9_-]{22,32}$/;

export function isRecipeId(id: string): id is Id<"recipes"> {
  return CONVEX_ID_PATTERN.test(id);
}

export function isStorageId(id: string): id is Id<"_storage"> {
  return CONVEX_ID_PATTERN.test(id);
}
