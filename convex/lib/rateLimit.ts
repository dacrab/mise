import { ConvexError } from "convex/values";
import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import type { RateLimitAction } from "./limits";

export const LIMITS = {
  "recipe:create": { max: 10, windowMs: 60 * 60 * 1000 },
  "recipe:update": { max: 120, windowMs: 60 * 60 * 1000 },
  "bookmark:toggle": { max: 60, windowMs: 60 * 60 * 1000 },
  "upload:generate": { max: 30, windowMs: 60 * 60 * 1000 },
} satisfies Record<RateLimitAction, { max: number; windowMs: number }>;

export async function checkRateLimit(ctx: MutationCtx, userId: Id<"users">, action: RateLimitAction) {
  const limit = LIMITS[action];
  const windowStart = Date.now() - limit.windowMs;

  const recent = await ctx.db
    .query("rateLimits")
    .withIndex("by_user_action", (q) => q.eq("userId", userId).eq("action", action).gte("_creationTime", windowStart))
    .take(limit.max);

  if (recent.length >= limit.max) {
    throw new ConvexError("Too many requests. Please try again later.");
  }

  const expired = await ctx.db
    .query("rateLimits")
    .withIndex("by_user_action", (q) => q.eq("userId", userId).eq("action", action).lt("_creationTime", windowStart))
    .collect();
  await Promise.all(expired.map((row) => ctx.db.delete(row._id)));

  await ctx.db.insert("rateLimits", { userId, action });
}
