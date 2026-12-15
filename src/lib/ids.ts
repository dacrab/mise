import type { Id } from "convex/_generated/dataModel";

const CONVEX_ID_PATTERN = /^[A-Za-z0-9_-]{22,32}$/;

export const isRecipeId = (id: string): id is Id<"recipes"> => CONVEX_ID_PATTERN.test(id);
export const isStorageId = (id: string): id is Id<"_storage"> => CONVEX_ID_PATTERN.test(id);
